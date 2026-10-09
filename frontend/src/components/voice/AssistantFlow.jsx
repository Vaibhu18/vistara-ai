import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { aiService } from "@/services/ai.service";
import { CallClient, micMessage } from "@/features/voice/callClient";
import { Ringtone } from "@/features/voice/ringtone";
import { consumeCall, getCallQuota } from "@/features/voice/callQuota";
import { AssistantContext } from "./assistantContext";
import AssistantForm from "./AssistantForm";
import { CallScreen, IncomingCall, EndedCard } from "./CallUI";
import { T } from "./voiceStrings";

const IN_CALL = ["LISTENING", "THINKING", "SPEAKING", "MUTED"];
const NO_LEVELS = { ai: 0, user: 0 };
const MIC_ERRORS = ["NotAllowedError", "SecurityError", "NotFoundError", "NotReadableError", "OverconstrainedError"];

export function AssistantProvider({ children }) {
  const [request, setRequest] = useState(null);
  const [phase, setPhase] = useState("idle");
  const [callState, setCallState] = useState("CONNECTING");
  const [submitting, setSubmitting] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [result, setResult] = useState({});
  const [lang, setLang] = useState("mr");
  const clientRef = useRef(null);
  const connectedAtRef = useRef(0);
  const ringtone = useRef(new Ringtone());
  const strings = T[lang] || T.en;
  const inCall = IN_CALL.includes(callState);

  useEffect(() => {
    const tone = ringtone.current;
    if (callState === "RINGING") tone.start();
    else tone.stop();
    return () => tone.stop();
  }, [callState]);

  useEffect(() => {
    if (!inCall) return undefined;
    if (!connectedAtRef.current) connectedAtRef.current = Date.now();
    const tick = () => setSeconds(Math.floor((Date.now() - connectedAtRef.current) / 1000));
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [inCall]);

  useEffect(() => {
    const hangUp = () => clientRef.current && !clientRef.current.ended && clientRef.current.hangUp();
    window.addEventListener("pagehide", hangUp);
    return () => {
      window.removeEventListener("pagehide", hangUp);
      hangUp();
    };
  }, []);

  const open = useCallback((req) => {
    setRequest(req);
    setLang(req?.lead?.language || "mr");
    setPhase("form");
    setResult({});
  }, []);

  const close = useCallback(() => {
    if (clientRef.current && !clientRef.current.ended) clientRef.current.decline();
    clientRef.current = null;
    connectedAtRef.current = 0;
    setPhase("idle");
    setRequest(null);
    setSeconds(0);
    setMuted(false);
    setCallState("CONNECTING");
  }, []);

  const handleAnswer = useCallback(async () => {
    setPhase("call");
    try {
      await clientRef.current?.answer();
    } catch (err) {
      toast.error(micMessage(err));
    }
  }, []);

  const handleCancel = useCallback(() => {
    close();
    toast.info("Call cancelled.");
  }, [close]);

  const getLevels = useCallback(() => clientRef.current?.getLevels() || NO_LEVELS, []);

  const beginCall = useCallback(
    async (values) => {
      const property = values.property || request?.property;
      if (!property?._id) {
        toast.error("Please choose a project first.");
        return;
      }
      if (getCallQuota().remaining <= 0) {
        toast.error(T[values.language]?.limitTitle || T.en.limitTitle);
        return;
      }

      setSubmitting(true);
      setLang(values.language);
      try {
        const payload = {
          mode: request.mode,
          consent: true,
          cancelPrevious: true,
          propertyId: property._id,
          gender: values.gender,
          language: values.language,
          ...(request.leadToken
            ? { leadToken: request.leadToken }
            : {
                name: values.name,
                phone: values.phone,
                configuration: values.configuration || "",
                purpose: values.purpose,
              }),
        };
        const { data } = await aiService.createCall(payload);
        const call = data.data;
        if (!call?.callToken) throw new Error("Call could not be created.");

        setRequest((r) => ({ ...r, property }));
        connectedAtRef.current = 0;
        setSeconds(0);
        setMuted(false);

        const client = new CallClient({
          token: call.callToken,
          direction: call.direction,
          onEvent: (type, p) => {
            if (type === "state") {
              setCallState(p);
              if (p === "RINGING") setPhase("ringing");
            }
            if (type === "connected") consumeCall();
            if (type === "ended") {
              setResult({ outcome: p.outcome, reason: p.reason, duration: p.duration });
              setPhase("ended");
            }
            if (type === "error") {
              setResult({ error: p });
              setPhase("ended");
            }
            if (type === "notice" && p === "time_limit") toast.info(T[values.language]?.limit || T.en.limit);
          },
        });
        clientRef.current = client;

        setCallState(call.direction === "OUTBOUND" ? "DIALING" : "CONNECTING");
        setPhase("call");
        await client.start();
      } catch (err) {
        clientRef.current = null;
        const msg = err?.response?.data?.message || (MIC_ERRORS.includes(err?.name) ? micMessage(err) : "We could not start the call. Please check your connection and try again.");
        setResult({ error: { message: msg } });
        setPhase("ended");
      } finally {
        setSubmitting(false);
      }
    },
    [request],
  );

  const value = useMemo(() => ({ open }), [open]);

  return (
    <AssistantContext.Provider value={value}>
      {children}

      <Dialog open={phase === "form"} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-h-[92dvh] gap-0 overflow-y-auto rounded-2xl p-5 sm:max-w-lg sm:p-6" data-testid="assistant-form">
          {request && (
            <AssistantForm key={`${request.mode}-${request.property?._id || "any"}`} request={request} onSubmit={beginCall} onClose={close} submitting={submitting} />
          )}
        </DialogContent>
      </Dialog>

      {phase === "ringing" && request && <IncomingCall request={request} strings={strings} onAnswer={handleAnswer} onDecline={close} />}

      {phase === "call" && request && (
        <CallScreen
          state={callState}
          seconds={seconds}
          muted={muted}
          request={request}
          strings={strings}
          lang={lang}
          getLevels={getLevels}
          onCancelDial={handleCancel}
          onHangUp={() => clientRef.current?.hangUp()}
          onMute={() => {
            const next = !muted;
            setMuted(next);
            clientRef.current?.setMuted(next);
          }}
        />
      )}

      {phase === "ended" && request && (
        <EndedCard
          outcome={result.outcome}
          error={result.error}
          seconds={result.duration || seconds}
          request={request}
          strings={strings}
          onClose={close}
          onRetry={() => {
            setPhase("form");
            setResult({});
            setSeconds(0);
            connectedAtRef.current = 0;
            setCallState("CONNECTING");
          }}
        />
      )}
    </AssistantContext.Provider>
  );
}
