import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { MoreHorizontal, ShieldCheck, UserPlus, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/common/EmptyState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useUserData } from "@/hooks/useUserData";
import { useDataStore } from "@/store/dataStore";
import { employeeSchema } from "@/schemas";
import { generateEmployeeId } from "@/data/employees";
import { formatDate } from "@/utils/format";

const ROLES = ["Admin", "Fleet Manager", "Viewer"];

export function EmployeesManager({ ownerId }) {
  const { employees, plan, subscription } = useUserData(ownerId);
  const addEmployee = useDataStore((state) => state.addEmployee);
  const updateEmployee = useDataStore((state) => state.updateEmployee);
  const removeEmployee = useDataStore((state) => state.removeEmployee);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: { name: "", email: "", role: "Viewer" },
  });

  const role = watch("role");
  const atLimit = plan ? employees.length >= plan.userLimit : false;

  function openInvite() {
    if (atLimit) {
      toast.error("Your plan's team member limit has been reached.", {
        description: "Upgrade your plan to invite more employees.",
      });
      return;
    }
    setInviteOpen(true);
  }

  async function onInvite(values) {
    if (employees.some((employee) => employee.email.toLowerCase() === values.email.toLowerCase())) {
      toast.error("An employee with this email already exists.");
      return;
    }
    addEmployee({
      id: generateEmployeeId(),
      companyOwnerId: ownerId,
      name: values.name,
      email: values.email,
      role: values.role,
      status: "invited",
      addedAt: new Date().toISOString(),
    });
    toast.success("Invitation sent.", {
      description: "The employee will receive an email invitation.",
    });
    reset();
    setInviteOpen(false);
  }

  function changeRole(employee, nextRole) {
    updateEmployee(employee.id, { role: nextRole });
    toast.success(`${employee.name} is now a ${nextRole}.`);
  }

  function toggleStatus(employee) {
    const nextStatus = employee.status === "suspended" ? "active" : "suspended";
    updateEmployee(employee.id, { status: nextStatus });
    toast.success(`${employee.name} ${nextStatus === "active" ? "reactivated" : "suspended"}.`);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    removeEmployee(deleteTarget.id);
    toast.success("Employee removed from the fleet team.");
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-5">
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-navy">
            {employees.length} team member{employees.length === 1 ? "" : "s"}
            {plan ? ` of ${plan.userLimit} allowed` : ""}
          </p>
          <p className="text-xs text-muted-foreground">
            {subscription?.status === "active" ? "Invite team members to collaborate on compliance." : "An active subscription is required for team changes."}
          </p>
        </div>
        <Button variant="accent" onClick={openInvite}>
          <UserPlus className="h-4 w-4" /> Invite employee
        </Button>
      </Card>

      {employees.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No employees yet"
          description="Invite fleet managers and viewers to collaborate on compliance."
          action={<Button variant="accent" onClick={openInvite}><UserPlus className="h-4 w-4" /> Invite employee</Button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Added</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <p className="font-medium text-navy">{employee.name}</p>
                    <p className="text-xs text-muted-foreground">{employee.email}</p>
                  </TableCell>
                  <TableCell><StatusBadge status={employee.role} label={employee.role} dot={false} /></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(employee.addedAt)}</TableCell>
                  <TableCell><StatusBadge status={employee.status} /></TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label="Employee actions">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem disabled={employee.role === "Admin"} onClick={() => changeRole(employee, "Admin")}>
                          <ShieldCheck /> Make Admin
                        </DropdownMenuItem>
                        <DropdownMenuItem disabled={employee.role === "Fleet Manager"} onClick={() => changeRole(employee, "Fleet Manager")}>
                          Make Fleet Manager
                        </DropdownMenuItem>
                        <DropdownMenuItem disabled={employee.role === "Viewer"} onClick={() => changeRole(employee, "Viewer")}>
                          Make Viewer
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => toggleStatus(employee)}>
                          {employee.status === "suspended" ? "Reactivate" : "Suspend"}
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeleteTarget(employee)}>
                          Remove employee
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog
        open={inviteOpen}
        onOpenChange={(value) => {
          setInviteOpen(value);
          if (!value) reset();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite an employee</DialogTitle>
            <DialogDescription>
              An invitation will be sent to the email address you provide.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onInvite)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="employeeName">Full name</Label>
              <Input id="employeeName" {...register("name")} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="employeeEmail">Email address</Label>
              <Input id="employeeEmail" type="email" {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={role} onValueChange={(value) => setValue("role", value, { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ROLES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
              <Button type="submit" variant="accent" disabled={isSubmitting}>
                {isSubmitting ? "Inviting…" : "Send invitation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title="Remove employee?"
        description="This employee will lose access to the fleet account. This cannot be undone."
        confirmLabel="Remove"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
