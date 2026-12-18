"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Loader2, Save, Trash2, UserRound } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const BIO_MAX_LENGTH = 300
const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

export interface ProfileFormUser {
  name: string
  email: string
  role: string
  phone: string
  bio: string
  image: string
  premium?: boolean
}

interface ProfileFormProps {
  user: ProfileFormUser
  /** Called by the Cancel button — returns to the read-only profile card */
  onCancel?: () => void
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

  if (values.bio.length > BIO_MAX_LENGTH) {
    return `Bio must be ${BIO_MAX_LENGTH} characters or fewer.`
  }

  return null
}

export function ProfileForm({ user, onCancel }: ProfileFormProps) {
  const [values, setValues] = useState<ProfileFormUser>(user)
  const [isSaving, setIsSaving] = useState(false)

  // Uploaded profile picture + local preview state
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Revoke the object URL when the component unmounts or the file changes
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    }
  }, [imagePreview])

  const isDirty = (Object.keys(values) as (keyof ProfileFormUser)[]).some(
    (key) => values[key] !== user[key]
  )
  const hasChanges = isDirty || imageFile !== null

  const savedImage = values.image.trim()
  const previewSrc = imagePreview || (isHttpUrl(savedImage) ? savedImage : null)

  function update<K extends keyof ProfileFormUser>(
    key: K,
    value: ProfileFormUser[K]
  ) {
    setValues((previous) => ({ ...previous, [key]: value }))
  }

  /**
   * Profile picture chosen by the user: validates the file, uploads it to
   * ImgBB and stores the returned URL in `values.image`. Save then persists
   * it through authClient.updateUser.
   */
  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (PNG, JPG or WebP).")
      input.value = ""
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 5 MB or smaller.")
      input.value = ""
      return
    }

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("image", file)
      const imgbbAPI = `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`

      const res = await fetch(imgbbAPI, { method: "POST", body: formData })
      const result = await res.json().catch(() => null)

      if (!res.ok || result?.error || !result?.data?.url) {
        toast.error(result?.error?.message || "Image upload failed. Try again.")
        input.value = ""
        return
      }

      const imgURL: string = result.data.url
      update("image", imgURL)
      setImageFile(file)
      setImagePreview((previous) => {
        if (previous) URL.revokeObjectURL(previous)
        return URL.createObjectURL(file)
      })
    } catch {
      toast.error("Image upload failed. Check your connection and try again.")
      input.value = ""
    } finally {
      setIsUploading(false)
    }
  }

  function clearImage() {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageFile(null)
    setImagePreview(null)
    // The upload already wrote the new URL into values — restore the original
    update("image", user.image)
    if (fileInputRef.current) fileInputRef.current.value = ""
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
        image: savedImage || undefined,
      })

      if (updateError) {
        toast.error(updateError.message || "Could not update your profile.")
        return
      }

      toast.success("Profile updated.")

      await authClient.getSession({
        query: { disableCookieCache: true },
      })
      onCancel?.()
    } catch {
      toast.error("Could not update your profile. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Profile picture upload */}
      <div className="space-y-2">
        <Label htmlFor="profile-image">Profile picture</Label>
        <div className="flex items-center gap-4">
          <span
            className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-sm font-bold text-muted-foreground"
            aria-hidden="true"
          >
            {previewSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewSrc}
                alt="Profile preview"
                className="size-full object-cover"
              />
            ) : (
              initials(values.name) || <UserRound className="size-6" />
            )}
          </span>

          <div className="min-w-0 flex-1 space-y-2">
            <Input
              ref={fileInputRef}
              id="profile-image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              disabled={isUploading}
              className="cursor-pointer file:mr-3 file:cursor-pointer"
            />
            <div className="flex items-center gap-3">
              {isUploading ? (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Loader2 className="size-3 animate-spin" />
                  Uploading image…
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  PNG, JPG or WebP · max 5 MB
                  {imageFile && (
                    <span className="font-medium text-foreground">
                      {" "}
                      · {imageFile.name}
                    </span>
                  )}
                </p>
              )}
              {imageFile && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={clearImage}
                  disabled={isUploading}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3" />
                  Remove
                </Button>
              )}
            </div>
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
        <Button type="submit" disabled={isSaving || isUploading || !hasChanges}>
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
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={onCancel}
          >
            Cancel
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={isSaving || !isDirty}
            onClick={() => setValues(user)}
          >
            Reset
          </Button>
        )}
        {!hasChanges && (
          <p className="text-xs text-muted-foreground">Nothing to save yet.</p>
        )}
      </div>
    </form>
  )
}
