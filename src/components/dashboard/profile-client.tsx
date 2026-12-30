"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { useApi } from "@/lib/use-api";

export function ProfileClient({
  user,
}: {
  user: { name: string; email: string; phone: string | null; defaultCity: string; address: string };
}) {
  const { call, loading } = useApi();
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone ?? "", defaultCity: user.defaultCity, address: user.address });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader title="Profile details" description={user.email} />
        <CardBody className="space-y-4">
          <Field label="Full name" required><Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
          <Field label="Phone number" required><Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></Field>
          <Field label="Default city"><Input value={profile.defaultCity} onChange={(e) => setProfile({ ...profile, defaultCity: e.target.value })} /></Field>
          <Field label="Address"><Input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} /></Field>
          <Button loading={loading} onClick={() => call("/api/profile", { method: "PATCH", body: profile, success: "Profile updated" })}>
            Save changes
          </Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Security & password" description="Update your account password" />
        <CardBody className="space-y-4">
          <Field label="Current password" required><Input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
          <Field label="New password" required hint="Min 8 chars, uppercase letter & number"><Input type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
          <Field label="Confirm new password" required><Input type="password" value={pw.confirmPassword} onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })} /></Field>
          <Button
            loading={loading}
            onClick={async () => {
              const r = await call("/api/profile", { method: "PUT", body: pw, success: "Password updated" });
              if (r.ok) setPw({ currentPassword: "", newPassword: "", confirmPassword: "" });
            }}
          >
            Change password
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}
