// Builds the link-preview clip (public/og/works.mp4): a dark wall of screens from
// every case, its columns drifting up and down at their own speeds, plus a
// 1200×630 poster (public/og/cover.jpg). The clip loops without a seam: each
// column moves by exactly one length of its own tile strip over the clip.
//
//   swiftc -O scripts/og-wall.swift -o /tmp/og-wall && /tmp/og-wall
//   /tmp/og-wall --sheet /tmp/sheet   # also dumps a frame every second for review
//
// Run from the repo root. Tiles are listed in `columns` below.
import AVFoundation
import CoreImage
import CoreImage.CIFilterBuiltins
import ImageIO

let S = 1080                      // square: Telegram shows it larger than 1.91:1
let fps = 30
let length = 10.0                 // seconds in one loop
let side = CGFloat(S)
let full = CGRect(x: 0, y: 0, width: S, height: S)
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
let ctx = CIContext(options: [.workingColorSpace: srgb])

let colW: CGFloat = 250           // tile width
let gap: CGFloat = 20             // between tiles and columns
let radius: CGFloat = 14
let maxH: CGFloat = 1.45          // tallest tile, as a share of its width
let bg = CIImage(color: CIColor(red: 0.035, green: 0.035, blue: 0.043)).cropped(to: full)

let i = "public/images/"
// One strip per column. Neighbours mix cases, so no column reads as one project.
let columns: [[String]] = [
  ["home/fintrack-card-v2.png", "7pr/ui-kit-v2.png", "concepts/budget.png", "rentag/discovery.png", "mpgo/shot-buttons.png", "linky/library.png"],
  ["7pr/dashboard-v3.png", "fintrack/analytics-gauge.jpg", "linky/cover.jpg", "concepts/weather.png", "rentag/info-tabs.png", "home/vodokachka-card.png"],
  ["mpgo/shot-state.png", "rentag/deal-screen.png", "concepts/chat.png", "7pr-cover/villa.jpg", "fintrack/home-balance-1.png", "linky/onboarding.png"],
  ["linky/landing.png", "home/rentag-card.png", "fintrack/goals-single.jpg", "7pr/catalog-v3.png", "concepts/net-worth.png", "mpgo/hero.jpg"],
  ["rentag/flow-form.png", "concepts/game-modes.png", "home/7pr-card-v2.png", "fintrack/lock-category.jpg", "home/linky-card-v2.png", "7pr-cover/arbat.jpg"],
].map { $0.map { i + $0 } }

func rounded(_ img: CIImage, _ r: CGFloat) -> CIImage {
  let g = CIFilter.roundedRectangleGenerator()
  g.extent = img.extent; g.radius = Float(r); g.color = .white
  let m = CIFilter.blendWithAlphaMask()
  m.inputImage = img; m.backgroundImage = CIImage.empty(); m.maskImage = g.outputImage!
  return m.outputImage!.cropped(to: img.extent)
}

/// A tile: the image scaled to the column width, cropped from the top if it is
/// too tall, rounded, with its origin at (0, 0).
func tile(_ path: String) -> CIImage {
  var img = CIImage(contentsOf: URL(fileURLWithPath: path))!
  let e = img.extent
  let k = colW / e.width
  img = img.transformed(by: .init(translationX: -e.minX, y: -e.minY)).transformed(by: .init(scaleX: k, y: k))
  let h = min(img.extent.height, colW * maxH).rounded()
  // Core Image's origin is bottom-left: keep the top of the screen.
  img = img.cropped(to: CGRect(x: 0, y: img.extent.height - h, width: colW, height: h))
    .transformed(by: .init(translationX: 0, y: -(img.extent.height - h)))
  return rounded(img, radius)
}

/// A column's strip, drawn once as a flat image so each frame only moves it.
struct Strip { let img: CIImage; let period: CGFloat }
let strips: [Strip] = columns.map { paths in
  let tiles = paths.map(tile)
  let period = tiles.reduce(0) { $0 + $1.extent.height + gap }
  // Enough copies to cover the frame at any offset.
  let copies = Int((side / period).rounded(.up)) + 2
  var strip = CIImage.empty(); var y: CGFloat = 0
  for _ in 0..<copies {
    for t in tiles {
      strip = t.transformed(by: .init(translationX: 0, y: y)).composited(over: strip)
      y += t.extent.height + gap
    }
  }
  let flat = ctx.createCGImage(strip, from: CGRect(x: 0, y: 0, width: colW, height: y), format: .RGBA8, colorSpace: srgb)!
  return Strip(img: CIImage(cgImage: flat), period: period)
}

// Columns sit edge to edge across a slightly wider-than-square wall, so the outer
// ones are cut by the frame, as on a real board.
let wallW = CGFloat(columns.count) * colW + CGFloat(columns.count - 1) * gap
let x0 = (side - wallW) / 2
// Odd columns go up, even ones down; each covers one strip length per loop.
let laps: [CGFloat] = [1, -1, 1, -1, 1]
let starts: [CGFloat] = [0, 0.35, 0.7, 0.15, 0.5]

func render(_ time: Double) -> CIImage {
  var out = bg
  for (c, s) in strips.enumerated() {
    let p = CGFloat(time / length) * laps[c] + starts[c]
    let frac = p - p.rounded(.down)
    let y = -frac * s.period - s.period * 0.5
    out = s.img.transformed(by: .init(translationX: x0 + CGFloat(c) * (colW + gap), y: y)).composited(over: out)
  }
  // A soft fade at the top and bottom edges.
  let fade = CIFilter.linearGradient()
  let dark = CIColor(red: 0.035, green: 0.035, blue: 0.043, alpha: 0.85), clear = CIColor(red: 0.035, green: 0.035, blue: 0.043, alpha: 0)
  fade.point0 = CGPoint(x: 0, y: 0); fade.point1 = CGPoint(x: 0, y: 140); fade.color0 = dark; fade.color1 = clear
  let top = CIFilter.linearGradient()
  top.point0 = CGPoint(x: 0, y: side); top.point1 = CGPoint(x: 0, y: side - 140); top.color0 = dark; top.color1 = clear
  return top.outputImage!.cropped(to: full).composited(over: fade.outputImage!.cropped(to: full).composited(over: out))
}

// MARK: output

let args = CommandLine.arguments
let sheetDir = args.firstIndex(of: "--sheet").map { args[$0 + 1] }
let outURL = URL(fileURLWithPath: "public/og/works.mp4")
try? FileManager.default.removeItem(at: outURL)
let writer = try! AVAssetWriter(outputURL: outURL, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: S, AVVideoHeightKey: S,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 3_000_000,
                                    AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel],
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
  kCVPixelBufferWidthKey as String: S, kCVPixelBufferHeightKey as String: S])
writer.shouldOptimizeForNetworkUse = true
writer.add(input); writer.startWriting(); writer.startSession(atSourceTime: .zero)

let total = Int((length * Double(fps)).rounded())
if let dir = sheetDir { try? FileManager.default.createDirectory(atPath: dir, withIntermediateDirectories: true) }
for f in 0..<total {
  let img = render(Double(f) / Double(fps)).cropped(to: full)
  while !input.isReadyForMoreMediaData { usleep(1000) }
  var pb: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
  ctx.render(img, to: pb!, bounds: full, colorSpace: srgb)
  adaptor.append(pb!, withPresentationTime: CMTime(value: Int64(f), timescale: Int32(fps)))
  if let dir = sheetDir, f % fps == 0 {
    try! ctx.writeJPEGRepresentation(of: img, to: URL(fileURLWithPath: "\(dir)/\(String(format: "%03d", f)).jpg"),
                                     colorSpace: srgb, options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: 0.7])
  }
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }; done.wait()
guard writer.status == .completed else { print("failed:", writer.error!); exit(1) }

// Poster for clients that only read og:image (1.91:1): the wall's middle band.
let pw: CGFloat = 1200, ph: CGFloat = 630
let k = pw / side
let poster = render(0).transformed(by: .init(scaleX: k, y: k)).transformed(by: .init(translationX: 0, y: (ph - pw) / 2))
try! ctx.writeJPEGRepresentation(of: poster.cropped(to: CGRect(x: 0, y: 0, width: pw, height: ph)),
                                 to: URL(fileURLWithPath: "public/og/cover.jpg"), colorSpace: srgb,
                                 options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: 0.85])
print(String(format: "ok: %d frames, %.1f s", total, length))
