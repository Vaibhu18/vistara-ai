import { useState, useCallback } from "react";
import { useAsync } from "@/hooks/useAsync";
import { useDebounce } from "@/hooks/useDebounce";
import { toast } from "sonner";
import {
  IoSearch,
  IoBusinessOutline,
  IoCheckmarkCircle,
  IoCloseCircle,
  IoTimeOutline,
  IoKeyOutline,
  IoCopyOutline,
  IoShieldCheckmarkOutline,
  IoEyeOutline,
} from "react-icons/io5";
import { PageHeader } from "@/components/layout/DashboardLayout";
import Drawer, { Section, KeyValue } from "@/components/reusables/Drawer";
import {
  EmptyState,
  ErrorState,
  Pagination,
  Pill,
  formatDateTime,
  apiError,
} from "@/components/reusables";
import { FilterSelect } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { propertyRequestService } from "@/services/propertyRequest.service";

function RequestStatusPill({ status }) {
  if (status === "APPROVED") {
    return (
      <Pill tone="success" className="gap-1 font-semibold">
        <IoCheckmarkCircle className="size-3" /> Approved
      </Pill>
    );
  }
  if (status === "REJECTED") {
    return (
      <Pill tone="destructive" className="gap-1 font-semibold">
        <IoCloseCircle className="size-3" /> Rejected
      </Pill>
    );
  }
  return (
    <Pill tone="warning" className="gap-1 font-semibold">
      <IoTimeOutline className="size-3 animate-pulse" /> Pending Review
    </Pill>
  );
}

export default function ListingRequestsPage() {
  const [f, setF] = useState({ search: "", status: "", page: 1 });
  const search = useDebounce(f.search);
  const [selectedReq, setSelectedReq] = useState(null);
  const [approveDialogReq, setApproveDialogReq] = useState(null);
  const [rejectDialogReq, setRejectDialogReq] = useState(null);
  const [credentialsResult, setCredentialsResult] = useState(null);

  // Form states for approval
  const [customPassword, setCustomPassword] = useState("");
  const [isApproving, setIsApproving] = useState(false);

  // Form states for rejection
  const [rejectReason, setRejectReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);

  const list = useAsync(() => {
    const p = { page: f.page, limit: 12 };
    if (search) p.search = search;
    if (f.status) p.status = f.status;
    return propertyRequestService.getRequests(p).then((r) => r.data.data);
  }, [f, search]);

  const { data, loading, reload } = list;
  const requests = data?.requests || [];
  const pendingCount = data?.pendingCount || 0;

  const handleApprove = async () => {
    if (!approveDialogReq) return;
    setIsApproving(true);
    try {
      const payload = {};
      if (customPassword.trim()) payload.password = customPassword.trim();
      const res = await propertyRequestService.approveRequest(approveDialogReq._id, payload);
      const creds = res.data?.data?.credentials;
      setCredentialsResult({
        ...creds,
        developerName: approveDialogReq.developerName,
        contactPerson: approveDialogReq.contactPerson,
      });
      toast.success("Listing request approved and builder account created!");
      reload();
    } catch (err) {
      toast.error(apiError(err) || "Failed to approve listing request.");
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    if (!rejectDialogReq) return;
    if (!rejectReason.trim()) {
      toast.error("Please provide a rejection reason.");
      return;
    }
    setIsRejecting(true);
    try {
      await propertyRequestService.rejectRequest(rejectDialogReq._id, {
        reason: rejectReason.trim(),
      });
      toast.success("Listing request marked as rejected.");
      setRejectDialogReq(null);
      setRejectReason("");
      reload();
    } catch (err) {
      toast.error(apiError(err) || "Failed to reject listing request.");
    } finally {
      setIsRejecting(false);
    }
  };

  const copyCredentials = () => {
    if (!credentialsResult) return;
    const text = `Vistara AI — Builder Portal Access\n\nLogin URL: ${window.location.origin}/login\nEmail: ${credentialsResult.email}\nTemporary Password: ${credentialsResult.temporaryPassword}\n\nPlease change your password upon your first sign in.`;
    navigator.clipboard.writeText(text);
    toast.success("Login credentials copied to clipboard!");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Listing Requests"
        description="Verify developer credentials and grant builder portal dashboard access."
        actions={
          pendingCount > 0 && (
            <div className="flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400 border border-amber-500/20">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-amber-500" />
              </span>
              <span>{pendingCount} Pending Approval</span>
            </div>
          )
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="relative min-w-[220px] flex-1">
          <IoSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={f.search}
            onChange={(e) => setF((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
            placeholder="Search developer, representative, email, phone or MahaRERA..."
            className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus-visible:ring-3 focus-visible:ring-ring/40"
          />
        </div>
        <FilterSelect
          aria-label="Filter status"
          value={f.status}
          onChange={(e) => setF((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          options={[
            { value: "", label: "All statuses" },
            { value: "PENDING", label: "Pending Review" },
            { value: "APPROVED", label: "Approved" },
            { value: "REJECTED", label: "Rejected" },
          ]}
        />
      </div>

      {/* Requests Table */}
      {loading && !data ? (
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={IoBusinessOutline}
          title={f.search || f.status ? "No matching requests found" : "No listing requests yet"}
          description={
            f.search || f.status
              ? "Try adjusting your search query or filter options."
              : "When builders and developers submit property applications via the website, they will appear here for verification."
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 pl-4">Developer / Entity</th>
                <th className="p-3">Representative & Contact</th>
                <th className="p-3">Category & City</th>
                <th className="p-3">MahaRERA Number</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date Applied</th>
                <th className="p-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {requests.map((r) => (
                <tr key={r._id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-3 pl-4 font-semibold text-foreground">
                    <div className="flex items-center gap-2">
                      <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary text-xs font-bold">
                        {r.developerName?.charAt(0) || "B"}
                      </div>
                      <div>
                        <span>{r.developerName}</span>
                        {r.projectName && (
                          <p className="text-[11px] font-normal text-muted-foreground">{r.projectName}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="text-xs">
                      <p className="font-medium text-foreground">{r.contactPerson}</p>
                      <p className="text-muted-foreground">{r.phone}</p>
                      <p className="text-[11px] text-muted-foreground">{r.email}</p>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="text-xs">
                      <span className="font-medium">{r.city}</span>
                      <p className="text-[11px] text-muted-foreground">{r.projectType}</p>
                    </div>
                  </td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">
                    {r.reraNumber || "—"}
                  </td>
                  <td className="p-3">
                    <RequestStatusPill status={r.status} />
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {formatDateTime(r.createdAt)}
                  </td>
                  <td className="p-3 pr-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => setSelectedReq(r)}
                        className="h-8 gap-1 text-xs"
                      >
                        <IoEyeOutline className="size-3.5" /> Details
                      </Button>
                      {r.status === "PENDING" && (
                        <>
                          <Button
                            size="xs"
                            onClick={() => {
                              setApproveDialogReq(r);
                              setCustomPassword("");
                              setCredentialsResult(null);
                            }}
                            className="h-8 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold"
                          >
                            <IoCheckmarkCircle className="size-3.5 mr-1" /> Approve
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setRejectDialogReq(r);
                              setRejectReason("");
                            }}
                            className="h-8 text-destructive hover:bg-destructive/10 border-destructive/30 text-xs"
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={(p) => setF((prev) => ({ ...prev, page: p }))}
        />
      )}

      {/* Details Drawer */}
      <Drawer
        open={!!selectedReq}
        onClose={() => setSelectedReq(null)}
        title={selectedReq?.developerName || "Listing Request"}
        subtitle={selectedReq ? `${selectedReq.contactPerson} · ${selectedReq.city}` : ""}
        width="max-w-xl"
      >
        {selectedReq && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <RequestStatusPill status={selectedReq.status} />
              <span className="text-xs text-muted-foreground">
                Received: {formatDateTime(selectedReq.createdAt)}
              </span>
            </div>

            <Section title="Applicant & Contact Information">
              <KeyValue
                items={[
                  ["Company / Entity", selectedReq.developerName],
                  ["Authorized Person", selectedReq.contactPerson],
                  ["Official Email", selectedReq.email],
                  ["Phone Number", selectedReq.phone],
                  ["Project City", selectedReq.city],
                  ["Category", selectedReq.projectType],
                  ["MahaRERA Registration", selectedReq.reraNumber || "Not provided"],
                ]}
              />
            </Section>

            {selectedReq.message && (
              <Section title="Inventory Mix & Notes">
                <p className="rounded-xl border border-border bg-muted/40 p-3 text-xs leading-relaxed text-foreground">
                  “{selectedReq.message}”
                </p>
              </Section>
            )}

            {selectedReq.status === "APPROVED" && (
              <Section title="Approval & Provisioning Record">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs space-y-2">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <IoShieldCheckmarkOutline className="size-4" /> Builder Dashboard Account Activated
                  </div>
                  <p className="text-muted-foreground">
                    Approved by {selectedReq.reviewedBy?.name || "Admin"} on {formatDateTime(selectedReq.reviewedAt)}.
                  </p>
                  {selectedReq.createdUser && (
                    <p className="text-muted-foreground">
                      Linked Account Email: <span className="font-mono text-foreground font-semibold">{selectedReq.createdUser.email}</span>
                    </p>
                  )}
                  {selectedReq.createdProperty && (
                    <p className="text-muted-foreground">
                      Created Site: <span className="text-foreground font-medium">{selectedReq.createdProperty.siteName}</span>
                    </p>
                  )}
                </div>
              </Section>
            )}

            {selectedReq.status === "REJECTED" && (
              <Section title="Rejection Reason">
                <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">
                  <p className="font-semibold mb-1">Reason provided:</p>
                  <p className="text-muted-foreground">{selectedReq.rejectionReason || "Criteria not met."}</p>
                </div>
              </Section>
            )}

            {selectedReq.status === "PENDING" && (
              <div className="pt-4 flex gap-2">
                <Button
                  onClick={() => {
                    setApproveDialogReq(selectedReq);
                    setSelectedReq(null);
                    setCustomPassword("");
                    setCredentialsResult(null);
                  }}
                  className="flex-1 bg-primary text-primary-foreground font-semibold h-10"
                >
                  Approve & Create Account
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setRejectDialogReq(selectedReq);
                    setSelectedReq(null);
                    setRejectReason("");
                  }}
                  className="text-destructive border-destructive/30 hover:bg-destructive/10 h-10"
                >
                  Reject
                </Button>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Approve & Generate Credentials Dialog */}
      <Dialog open={!!approveDialogReq} onOpenChange={(open) => !open && setApproveDialogReq(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-card border-border">
          <DialogHeader className="text-left space-y-1.5">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <IoShieldCheckmarkOutline className="size-3.5" /> Grant Builder Portal Access
            </div>
            <DialogTitle className="text-lg font-bold text-foreground">
              Approve {approveDialogReq?.developerName}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Approving this application creates an official <span className="font-semibold text-foreground">BUILDER</span> account and links a property listing to this developer.
            </DialogDescription>
          </DialogHeader>

          {!credentialsResult ? (
            <div className="space-y-4 py-2">
              <div className="rounded-xl border border-border bg-muted/40 p-3 text-xs space-y-1">
                <p className="text-muted-foreground">
                  Login Email: <span className="font-mono font-semibold text-foreground">{approveDialogReq?.email}</span>
                </p>
                <p className="text-muted-foreground">
                  Contact Person: <span className="font-medium text-foreground">{approveDialogReq?.contactPerson}</span>
                </p>
                <p className="text-muted-foreground">
                  MahaRERA: <span className="font-mono text-foreground">{approveDialogReq?.reraNumber || "Not specified"}</span>
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                  <span>Custom Password (Optional)</span>
                  <span className="text-[11px] text-muted-foreground font-normal">Leave blank to auto-generate</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Vistara#2026 or leave blank"
                  value={customPassword}
                  onChange={(e) => setCustomPassword(e.target.value)}
                  className="h-10 text-xs font-mono"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setApproveDialogReq(null)}
                  disabled={isApproving}
                  className="flex-1 rounded-xl h-10 text-xs font-medium"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleApprove}
                  disabled={isApproving}
                  className="flex-1 rounded-xl h-10 bg-primary text-primary-foreground font-semibold text-xs"
                >
                  {isApproving ? "Provisioning..." : "Confirm & Grant Access"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
                  <IoCheckmarkCircle className="size-5" /> Account Successfully Created!
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between py-1 border-b border-emerald-500/20">
                    <span className="text-muted-foreground">Login Portal</span>
                    <span className="font-mono font-medium text-foreground">{window.location.origin}/login</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-emerald-500/20">
                    <span className="text-muted-foreground">Email</span>
                    <span className="font-mono font-bold text-foreground">{credentialsResult.email}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Temporary Password</span>
                    <span className="font-mono font-bold text-primary text-sm">{credentialsResult.temporaryPassword}</span>
                  </div>
                </div>
              </div>

              <Button
                onClick={copyCredentials}
                className="w-full h-10 rounded-xl bg-primary text-primary-foreground font-semibold text-xs gap-1.5 shadow-sm"
              >
                <IoCopyOutline className="size-4" /> Copy Login Credentials
              </Button>

              <Button
                variant="outline"
                onClick={() => setApproveDialogReq(null)}
                className="w-full h-9 rounded-xl text-xs font-medium"
              >
                Done
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Request Dialog */}
      <Dialog open={!!rejectDialogReq} onOpenChange={(open) => !open && setRejectDialogReq(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-card border-border">
          <DialogHeader className="text-left space-y-1.5">
            <DialogTitle className="text-lg font-bold text-foreground">
              Reject Listing Request
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Provide a clear reason for why {rejectDialogReq?.developerName} cannot be onboarded at this time.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <Textarea
              rows={3}
              placeholder="e.g. Invalid MahaRERA registration number, duplicate application, or project outside operational territories."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="text-xs"
            />

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setRejectDialogReq(null)}
                disabled={isRejecting}
                className="flex-1 rounded-xl h-10 text-xs font-medium"
              >
                Cancel
              </Button>
              <Button
                onClick={handleReject}
                disabled={isRejecting || !rejectReason.trim()}
                className="flex-1 rounded-xl h-10 bg-destructive text-destructive-foreground hover:bg-destructive/90 font-semibold text-xs"
              >
                {isRejecting ? "Rejecting..." : "Confirm Rejection"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
