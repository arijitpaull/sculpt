// Video testimonials, shown as stories above the testimonial wall.
// Files live in /public/videos. Add the file name (mp4, webm, mov…), the
// person's name and their designation. Stories play in this order.

export interface VideoTestimonial {
  /** File name inside /public/videos, e.g. "video1.mp4" */
  video: string
  name: string
  role: string
}

export const videoTestimonials: VideoTestimonial[] = [
  { video: "kent-mclaurin.mp4", name: "Kent McLaurin 🇺🇸", role: "Co-founder, KLMATM Digital LLC" },
]

// Where the "Upload a story" button sends clients. Use a Google Form with a
// file-upload question: uploads land in your Drive and each client can only
// see their own submission. While empty, the dialog shows the email below
// with a copy button instead.
export const storyUploadUrl = ""

export const storyUploadFallback = "contact@sculpt.work"
