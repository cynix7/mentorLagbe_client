"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Loader2, Save, UserRound } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const BIO_MAX_LENGTH = 300

interface ProfileFormUser {
  name: string
  email: string
  role: string
  phone: string
  bio: string
  image: string
}

interface ProfileFormProps {
  user: ProfileFormUser
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function validate(values: ProfileFormUser): string | null {
  if (!values.name.trim()) return "Name is required."
  if (values.name.trim().length > 100) return "Name is too long."

  const phone = values.phone.trim()
  if (phone && !/^[+\d][\d\s()-]{5,19}$/.test(phone)) {
    return "Enter a valid phone number (digits, spaces, +, - and parentheses only)."
  }

  const image = values.image.trim()
  if (image && !isHttpUrl(image)) {
    return "Profile picture must be a valid http:// or https:// image URL."
  }

  if (values.bio.length > BIO_MAX_LENGTH) {
    return `Bio must be ${BIO_MAX_LENGTH} characters or fewer.`
  }

  return null
}

export function ProfileForm({ user }: ProfileFormProps) {
  const [values, setValues] = useState<ProfileFormUser>(user)
  const [isSaving, setIsSaving] = useState(false)

  const isDirty = (Object.keys(values) as (keyof ProfileFormUser)[]).some(
    (key) => values[key] !== user[key]
  )

  const imageUrl = values.image.trim()
  const showImage = isHttpUrl(imageUrl)

  function update<K extends keyof ProfileFormUser>(
    key: K,
    value: ProfileFormUser[K]
  ) {
    setValues((previous) => ({ ...previous, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const error = validate(values)
    if (error) {
      toast.error(error)
      return
    }

    setIsSaving(true)
    try {
      const { error: updateError } = await authClient.updateUser({
        name: values.name.trim(),
        phone: values.phone.trim(),
        bio: values.bio.trim(),
        image: imageUrl || undefined,
      })

      if (updateError) {
        toast.error(updateError.message || "Could not update your profile.")
        return
      }

      toast.success("Profile updated.")
      // Refresh the session so the navbar avatar/name pick up the change
      await authClient.getSession({
        query: { disableCookieCache: true },
      })
    } catch {
      toast.error("Could not update your profile. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Profile picture */}
      <div className="space-y-2">
        <Label htmlFor="profile-image">Profile picture URL</Label>
        <div className="flex items-center gap-4">
          <span
            className={cn(
              "flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-sm font-bold text-muted-foreground"
            )}
            aria-hidden="true"
          >
            {showImage ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={imageUrl}
                alt="Profile preview"
                className="size-full object-cover"
              />
            ) : (
              initials(values.name) || <UserRound className="size-6" />
            )}
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <Input
              id="profile-image"
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={values.image}
              onChange={(event) => update("image", event.target.value)}
              autoComplete="off"
            />
            <p className="text-xs text-muted-foreground">
              Paste a direct image URL (ImgBB upload can be wired here later).
            </p>
          </div>
        </div>
      </div>

      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="profile-name">Name</Label>
        <Input
          id="profile-name"
          value={values.name}
          onChange={(event) => update("name", event.target.value)}
          placeholder="Your full name"
          maxLength={100}
          required
        />
      </div>

      {/* Email is read-only (Better Auth does not allow self-service changes) */}
      <div className="space-y-2">
        <Label htmlFor="profile-email">Email</Label>
        <Input id="profile-email" value={values.email} disabled readOnly />
        <p className="text-xs text-muted-foreground">
          Contact support to change your email address.
        </p>
      </div>

      {/* Phone */}
      <div className="space-y-2">
        <Label htmlFor="profile-phone">Phone</Label>
        <Input
          id="profile-phone"
          type="tel"
          placeholder="+880 1700-000000"
          value={values.phone}
          onChange={(event) => update("phone", event.target.value)}
          autoComplete="tel"
        />
      </div>

      {/* Bio */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="profile-bio">Bio</Label>
          <span
            className={cn(
              "text-xs tabular-nums",
              values.bio.length > BIO_MAX_LENGTH
                ? "text-destructive"
                : "text-muted-foreground"
            )}
          >
            {values.bio.length}/{BIO_MAX_LENGTH}
          </span>
        </div>
        <Textarea
          id="profile-bio"
          placeholder="Tell students a little about yourself, your teaching style, or your interests…"
          value={values.bio}
          onChange={(event) => update("bio", event.target.value)}
          rows={4}
        />
      </div>

      <div className="flex items-center gap-3 border-t border-border pt-4">
        <Button type="submit" disabled={isSaving || !isDirty}>
          {isSaving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="size-4" />
              Save changes
            </>
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isSaving || !isDirty}
          onClick={() => setValues(user)}
        >
          Reset
        </Button>
        {!isDirty && (
          <p className="text-xs text-muted-foreground">Nothing to save yet.</p>
        )}
      </div>
    </form>
  )
}
