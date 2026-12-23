// Sample sites shown on /landing-pages.
//
// To add one: put <id>.webp (desktop, 16:10) and <id>-phone.webp in
// public/images/samples, <id>.mp4 in public/videos/samples, and add an entry here.
// The page, its structured data and the image sitemap all read this list.
export type SampleSite = {
  id: string
  name: string
  kind: string // what it is, in the words someone would search for
  moves: string // what the visitor sees happen
  bg: string // card colour, taken from the site itself
  fg: string
}

export const sampleSites: SampleSite[] = [
  {
    id: "kiln",
    name: "Kiln Street Renovations",
    kind: "Home renovation website",
    moves: "An old cottage is stripped back and rebuilt, week by week, as you scroll.",
    bg: "#A9CBF1",
    fg: "#1A2024",
  },
  {
    id: "bayfour",
    name: "Bay Four Auto Care",
    kind: "Car service website",
    moves: "The garage shutter rolls up to open the page. Choose your car and it asks for your price.",
    bg: "#EC3B38",
    fg: "#160605",
  },
  {
    id: "sidra",
    name: "Sidra Gardens and Pools",
    kind: "Pool builder website",
    moves: "Mosaic water parts to reveal the headline, then a pool is dug, tiled and filled.",
    bg: "#BDEBE8",
    fg: "#0F2630",
  },
  {
    id: "secondcoat",
    name: "Second Coat Painting",
    kind: "House painter website",
    moves: "A roller paints its way down the page and repaints the house in the colour you pick.",
    bg: "#1F3A5C",
    fg: "#F2F6FB",
  },
  {
    id: "wren",
    name: "Wren and Oak Joinery",
    kind: "Kitchen and joinery website",
    moves: "The logo is carved into the bench. Pick a finish and the whole kitchen changes.",
    bg: "#DDBE92",
    fg: "#2B1708",
  },
  {
    id: "ironbark",
    name: "Ironbark Landscapes",
    kind: "Landscaper website",
    moves: "A garden hose runs the length of the page and waters every section on the way.",
    bg: "#7DAE4A",
    fg: "#10200A",
  },
]

export const sampleImage = (id: string) => `/images/samples/${id}.webp`
export const samplePhone = (id: string) => `/images/samples/${id}-phone.webp`
export const sampleVideo = (id: string) => `/videos/samples/${id}.mp4`
