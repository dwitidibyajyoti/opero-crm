"use client";

import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveClientAction } from "@/lib/actions/clients";

type ClientFormValues = {
  name: string;
  company: string;
  phone: string;
  email: string;
  gstin: string;
  notes: string;
};

const initial: ClientFormValues = {
  name: "",
  company: "",
  phone: "",
  email: "",
  gstin: "",
  notes: "",
};

export function ClientForm({
  mode,
  clientId,
  initialValues,
}: {
  mode: "create" | "edit";
  clientId?: number;
  initialValues?: Partial<ClientFormValues>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ClientFormValues>({
    ...initial,
    ...initialValues,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDisabled = !values.name || !values.company || !values.phone || !values.email;

  function updateField(field: keyof ClientFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isDisabled || isSaving) return;

    setError(null);
    setIsSaving(true);
    try {
      const result = await saveClientAction(
        mode,
        {
          name: values.name,
          company: values.company,
          phone: values.phone,
          email: values.email,
          gstin: values.gstin || null,
          notes: values.notes || null,
        },
        clientId,
      );

      if (result.error) {
        throw new Error(result.error);
      }

      router.push("/app/clients");
      router.refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to save client");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error ? (
        <Card className="bg-white/[0.03] border-rose-500/20">
          <CardContent className="p-4 text-sm text-rose-200">{error}</CardContent>
        </Card>
      ) : null}

      <Card className="bg-white/[0.03]">
        <CardContent className="grid gap-5 p-4 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="client-name">Name</Label>
              <Input
                id="client-name"
                placeholder="Client name"
                value={values.name}
                onChange={(e) => updateField("name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-company">Company</Label>
              <Input
                id="client-company"
                placeholder="Company / studio"
                value={values.company}
                onChange={(e) => updateField("company", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="client-email">Email</Label>
              <Input
                id="client-email"
                type="email"
                placeholder="you@client.com"
                value={values.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-phone">Phone</Label>
              <Input
                id="client-phone"
                placeholder="+91 90000 00000"
                value={values.phone}
                onChange={(e) => updateField("phone", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-gstin">GSTIN (optional)</Label>
            <Input
              id="client-gstin"
              placeholder="27AAEPM0123C1Z9"
              value={values.gstin}
              onChange={(e) => updateField("gstin", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-notes">Notes</Label>
            <Textarea
              id="client-notes"
              placeholder="Add helpful context about this client..."
              value={values.notes}
              onChange={(e) => updateField("notes", e.target.value)}
            />
          </div>

        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => router.back()}
        >
          Cancel
        </Button>

        <Button type="submit" className="w-full sm:w-auto" disabled={isDisabled || isSaving}>
          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isSaving ? "Saving..." : mode === "create" ? "Create client-0" : "Update client"}
        </Button>
      </div>
    </form>
  );
}
