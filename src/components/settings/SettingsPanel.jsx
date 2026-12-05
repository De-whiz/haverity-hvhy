import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Bell, Building2, Lock, Save, ShieldCheck, UserRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/store/authStore";
import { useSettingsStore } from "@/store/settingsStore";
import { profileSchema, companySchema, passwordSchema } from "@/schemas";
import { DEFAULT_NOTIFICATION_PREFS } from "@/data/users";
import { notificationService } from "@/services/notificationService";
import { authService } from "@/services/authService";

const CHANNELS = [
  { key: "email", label: "Email notifications", description: "Expiry reminders and account updates by email." },
  { key: "sms", label: "SMS notifications", description: "Text message reminders for urgent expiries." },
  { key: "inApp", label: "In-app notifications", description: "Alerts inside your Haverity HVHY dashboard." },
  { key: "whatsapp", label: "WhatsApp notifications", description: "Optional WhatsApp reminders." },
];

const INTERVALS = [
  { key: 30, label: "30 days before expiry" },
  { key: 14, label: "14 days before expiry" },
  { key: 7, label: "7 days before expiry" },
  { key: 3, label: "3 days before expiry" },
  { key: 0, label: "On expiry day" },
];

export function SettingsPanel({ user, showCompany = false }) {
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const reminderSettings = useSettingsStore((state) => state.reminderSettings);
  const toggleReminder = useSettingsStore((state) => state.toggleReminder);
  const [prefs, setPrefs] = useState({ ...DEFAULT_NOTIFICATION_PREFS, ...user.notificationPrefs });
  const [savingPrefs, setSavingPrefs] = useState(false);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
    },
  });

  const companyForm = useForm({
    resolver: zodResolver(companySchema),
    defaultValues: {
      companyName: user.companyName || "",
      companyRegNumber: user.companyRegNumber || "",
      businessEmail: user.businessEmail || "",
      businessPhone: user.businessPhone || "",
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function saveProfile(values) {
    updateProfile(values);
    toast.success("Profile updated.");
  }

  async function saveCompany(values) {
    updateProfile(values);
    toast.success("Company details updated.");
  }

  async function savePassword(values) {
    await authService.resetPassword(user.email, values.newPassword);
    toast.success("Password updated.");
    passwordForm.reset();
  }

  async function savePreferences() {
    setSavingPrefs(true);
    try {
      await notificationService.updatePreferences(user.id, prefs);
      toast.success("Notification preferences saved.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingPrefs(false);
    }
  }

  return (
    <Tabs defaultValue="profile">
      <TabsList className="flex h-auto flex-wrap justify-start">
        <TabsTrigger value="profile"><UserRound className="h-4 w-4" /> Profile</TabsTrigger>
        {showCompany && <TabsTrigger value="company"><Building2 className="h-4 w-4" /> Company</TabsTrigger>}
        <TabsTrigger value="notifications"><Bell className="h-4 w-4" /> Notifications</TabsTrigger>
        <TabsTrigger value="security"><Lock className="h-4 w-4" /> Security</TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>Personal information</CardTitle>
            <CardDescription>Update the details associated with your account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={profileForm.handleSubmit(saveProfile)} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Full name</Label>
                  <Input id="fullName" {...profileForm.register("fullName")} />
                  {profileForm.formState.errors.fullName && (
                    <p className="text-xs text-destructive">{profileForm.formState.errors.fullName.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email address</Label>
                  <Input id="email" type="email" {...profileForm.register("email")} />
                  {profileForm.formState.errors.email && (
                    <p className="text-xs text-destructive">{profileForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone number</Label>
                  <Input id="phone" {...profileForm.register("phone")} />
                  {profileForm.formState.errors.phone && (
                    <p className="text-xs text-destructive">{profileForm.formState.errors.phone.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Account type</Label>
                  <Input value={user.accountType === "corporate" ? "Corporate" : "Individual"} disabled />
                </div>
              </div>
              <Button type="submit" variant="accent" disabled={profileForm.formState.isSubmitting}>
                <Save className="h-4 w-4" /> Save profile
              </Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>

      {showCompany && (
        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle>Company details</CardTitle>
              <CardDescription>Information shown on your corporate fleet account.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={companyForm.handleSubmit(saveCompany)} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="companyName">Company name</Label>
                    <Input id="companyName" {...companyForm.register("companyName")} />
                    {companyForm.formState.errors.companyName && (
                      <p className="text-xs text-destructive">{companyForm.formState.errors.companyName.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="companyRegNumber">Registration number</Label>
                    <Input id="companyRegNumber" {...companyForm.register("companyRegNumber")} />
                    {companyForm.formState.errors.companyRegNumber && (
                      <p className="text-xs text-destructive">{companyForm.formState.errors.companyRegNumber.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="businessEmail">Business email</Label>
                    <Input id="businessEmail" type="email" {...companyForm.register("businessEmail")} />
                    {companyForm.formState.errors.businessEmail && (
                      <p className="text-xs text-destructive">{companyForm.formState.errors.businessEmail.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="businessPhone">Business phone</Label>
                    <Input id="businessPhone" {...companyForm.register("businessPhone")} />
                    {companyForm.formState.errors.businessPhone && (
                      <p className="text-xs text-destructive">{companyForm.formState.errors.businessPhone.message}</p>
                    )}
                  </div>
                </div>
                <Button type="submit" variant="accent" disabled={companyForm.formState.isSubmitting}>
                  <Save className="h-4 w-4" /> Save company details
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      )}

      <TabsContent value="notifications">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification channels</CardTitle>
              <CardDescription>Choose how Haverity HVHY sends reminders.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {CHANNELS.map((channel) => (
                <div key={channel.key} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-navy">{channel.label}</p>
                    <p className="text-xs text-muted-foreground">{channel.description}</p>
                  </div>
                  <Switch
                    checked={Boolean(prefs[channel.key])}
                    onCheckedChange={(checked) => setPrefs((prev) => ({ ...prev, [channel.key]: checked }))}
                    aria-label={channel.label}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Reminder intervals</CardTitle>
              <CardDescription>Advance reminders are generated at each enabled interval.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {INTERVALS.map((interval) => (
                <div key={interval.key} className="flex items-center justify-between gap-4">
                  <p className="text-sm text-navy">{interval.label}</p>
                  <Switch
                    checked={Boolean(reminderSettings[interval.key])}
                    onCheckedChange={() => toggleReminder(interval.key)}
                    aria-label={interval.label}
                  />
                </div>
              ))}
              <Separator />
              <Button variant="accent" onClick={savePreferences} disabled={savingPrefs}>
                <Save className="h-4 w-4" /> {savingPrefs ? "Saving…" : "Save preferences"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="security">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Change password</CardTitle>
              <CardDescription>Choose a strong password and keep it private.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={passwordForm.handleSubmit(savePassword)} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="currentPassword">Current password</Label>
                  <Input id="currentPassword" type="password" {...passwordForm.register("currentPassword")} />
                  {passwordForm.formState.errors.currentPassword && (
                    <p className="text-xs text-destructive">{passwordForm.formState.errors.currentPassword.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="newPassword">New password</Label>
                  <Input id="newPassword" type="password" {...passwordForm.register("newPassword")} />
                  {passwordForm.formState.errors.newPassword && (
                    <p className="text-xs text-destructive">{passwordForm.formState.errors.newPassword.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Confirm new password</Label>
                  <Input id="confirmPassword" type="password" {...passwordForm.register("confirmPassword")} />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-destructive">{passwordForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>
                <Button type="submit" variant="accent" disabled={passwordForm.formState.isSubmitting}>
                  <Lock className="h-4 w-4" /> Update password
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Account security</CardTitle>
              <CardDescription>Keep your account protected.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-navy">Two-factor authentication</p>
                  <p className="text-xs text-muted-foreground">Planned for a future release.</p>
                </div>
                <Switch disabled aria-label="Two-factor authentication" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-navy">Active sessions</p>
                  <p className="text-xs text-muted-foreground">This browser session only.</p>
                </div>
                <span className="text-xs text-muted-foreground">1 device</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  );
}
