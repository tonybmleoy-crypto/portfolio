// Builds the link-preview clip (public/og/works.mp4): a seamless loop through the
// cases where each one flows into the next, plus a 1200×630 poster (public/og/cover.jpg).
//
//   swiftc -O scripts/og-video.swift -o /tmp/og-video && /tmp/og-video
//   /tmp/og-video --sheet /tmp/sheet   # also dumps a frame every 0.5 s for review
//
// Run from the repo root. Shots are listed in `shots` below.
import AVFoundation
import CoreImage
import CoreImage.CIFilterBuiltins
import ImageIO
import UniformTypeIdentifiers

let S = 1080                      // square: Telegram shows it larger than 1.91:1
let fps = 30
let T = 0.7                       // transition length, seconds
let side = CGFloat(S)
let full = CGRect(x: 0, y: 0, width: S, height: S)
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
let ctx = CIContext(options: [.workingColorSpace: srgb])

// MARK: sources

protocol Source { func frame(_ t: Double) -> CIImage }

struct Still: Source {
  let img: CIImage
  init(_ p: String) { img = CIImage(contentsOf: URL(fileURLWithPath: p))! }
  func frame(_ t: Double) -> CIImage { img }
}

struct Gif: Source {
  var frames: [CIImage] = []; var times: [Double] = []; var total = 0.0; let start: Double
  init(_ p: String, start: Double = 0) {
    self.start = start
    let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: p) as CFURL, nil)!
    for i in 0..<CGImageSourceGetCount(src) {
      let pr = CGImageSourceCopyPropertiesAtIndex(src, i, nil) as! [CFString: Any]
      let g = pr[kCGImagePropertyGIFDictionary] as! [CFString: Any]
      let d = (g[kCGImagePropertyGIFUnclampedDelayTime] as? Double) ?? 0.07
      frames.append(CIImage(cgImage: CGImageSourceCreateImageAtIndex(src, i, nil)!))
      times.append(total); total += max(d, 0.02)
    }
  }
  func frame(_ t: Double) -> CIImage {
    let tt = (start + t).truncatingRemainder(dividingBy: total)
    return frames[(times.lastIndex { $0 <= tt }) ?? 0]
  }
}

final class Video: Source {
  let gen: AVAssetImageGenerator; let start: Double; let crop: CGRect; let dur: Double
  var cache: [Int: CIImage] = [:]
  /// crop is in unit coordinates with a top-left origin, as you look at the frame.
  init(_ p: String, start: Double, crop: CGRect) {
    let asset = AVURLAsset(url: URL(fileURLWithPath: p))
    gen = AVAssetImageGenerator(asset: asset)
    gen.appliesPreferredTrackTransform = true
    gen.requestedTimeToleranceBefore = .zero; gen.requestedTimeToleranceAfter = .zero
    self.start = start; self.crop = crop; dur = CMTimeGetSeconds(asset.duration)
  }
  func frame(_ t: Double) -> CIImage {
    let k = Int(((start + t) * Double(fps)).rounded())
    if let c = cache[k] { return c }
    let secs = min(Double(k) / Double(fps), dur - 0.05)
    let cg = try! gen.copyCGImage(at: CMTime(seconds: secs, preferredTimescale: 600), actualTime: nil)
    let w = CGFloat(cg.width), h = CGFloat(cg.height)
    let r = CGRect(x: crop.minX * w, y: (1 - crop.maxY) * h, width: crop.width * w, height: crop.height * h)
    let img = CIImage(cgImage: cg).cropped(to: r).transformed(by: .init(translationX: -r.minX, y: -r.minY))
    cache[k] = img; return img
  }
}

// MARK: shots

struct Shot {
  let source: Source
  let hold: Double          // seconds on screen before the transition out starts
  let fill: CGFloat         // share of the square the longer side may take
  let radius: CGFloat       // corner rounding, in output pixels, for footage that has none
  let zoom: CGFloat         // slow push-in over the shot
  let glow: CIColor         // backdrop: this case's colour glowing out of `base`
  let base: CIColor
}

var shots = [
  // Fintrack: the gif opens on a blank screen, so start it a little in.
  Shot(source: Gif("public/images/fintrack/hero-promo.gif", start: 0.6), hold: 2.2, fill: 0.86, radius: 0, zoom: 1.04,
       glow: rgb(0x1d4f9c), base: rgb(0x06080f)),
  Shot(source: Still("public/images/home/7pr-card-v2.png"), hold: 1.8, fill: 0.9, radius: 0, zoom: 1.07,
       glow: rgb(0x167a68), base: rgb(0x060d0c)),
  Shot(source: Still("public/images/home/rentag-card.png"), hold: 1.8, fill: 0.9, radius: 36, zoom: 1.07,
       glow: rgb(0x5a2fc4), base: rgb(0x0b0914)),
  Shot(source: Video("public/images/linky/hero.mp4", start: 1.6,
                     crop: CGRect(x: 0.2, y: 0.03, width: 0.6, height: 0.72)),
       hold: 2.8, fill: 0.9, radius: 36, zoom: 1.04, glow: rgb(0xf7b26a), base: rgb(0xe9ebf0)),
]

func rgb(_ hex: Int) -> CIColor {
  CIColor(red: CGFloat(hex >> 16 & 0xff) / 255, green: CGFloat(hex >> 8 & 0xff) / 255, blue: CGFloat(hex & 0xff) / 255)
}

// Each case sits on its own colour: a glow rising from below the footage into a
// near-black (or, for the light case, near-white) base. Transitions blend them.
func backdrop(_ s: Shot) -> CIImage {
  let g = CIFilter.radialGradient()
  g.center = CGPoint(x: side * 0.5, y: side * 0.38)
  g.radius0 = 0; g.radius1 = Float(side * 0.85)
  g.color0 = s.glow; g.color1 = s.base
  return g.outputImage!.cropped(to: full)
}
let backgrounds = shots.map(backdrop)

func rounded(_ img: CIImage, _ r: CGFloat) -> CIImage {
  guard r > 0 else { return img }
  let g = CIFilter.roundedRectangleGenerator()
  g.extent = img.extent; g.radius = Float(r); g.color = .white
  let m = CIFilter.blendWithAlphaMask()
  m.inputImage = img; m.backgroundImage = CIImage.empty(); m.maskImage = g.outputImage!
  return m.outputImage!.cropped(to: img.extent)
}

/// The shot's footage at time t, centred in the square, with scale, x offset and opacity.
func layer(_ s: Shot, t: Double, scale: CGFloat, dx: CGFloat, alpha: CGFloat) -> CIImage {
  var img = s.source.frame(t)
  let e = img.extent
  let fit = side * s.fill / max(e.width, e.height)
  img = img.transformed(by: .init(translationX: -e.minX, y: -e.minY)).transformed(by: .init(scaleX: fit, y: fit))
  img = rounded(img, s.radius)
  // Soft shadow under the footage.
  let sh = CIFilter.roundedRectangleGenerator()
  sh.extent = img.extent.insetBy(dx: 16, dy: 16); sh.radius = 40
  sh.color = CIColor(red: 0, green: 0, blue: 0, alpha: 0.5)
  img = img.composited(over: sh.outputImage!.transformed(by: .init(translationX: 0, y: -18)).applyingGaussianBlur(sigma: 30))
  img = img.transformed(by: .init(translationX: -e.width * fit / 2, y: -e.height * fit / 2))
    .transformed(by: .init(scaleX: scale, y: scale))
    .transformed(by: .init(translationX: side / 2 + dx, y: side / 2))
  if alpha < 1 {
    let a = CIFilter.colorMatrix(); a.inputImage = img
    a.rVector = CIVector(x: alpha, y: 0, z: 0, w: 0); a.gVector = CIVector(x: 0, y: alpha, z: 0, w: 0)
    a.bVector = CIVector(x: 0, y: 0, z: alpha, w: 0); a.aVector = CIVector(x: 0, y: 0, z: 0, w: alpha)
    img = a.outputImage!  // premultiplied, so every channel scales with alpha
  }
  return img
}

func ease(_ x: Double) -> CGFloat {
  let p = min(max(x, 0), 1)
  return CGFloat(p < 0.5 ? 4 * p * p * p : 1 - pow(-2 * p + 2, 3) / 2)
}

func mix(_ a: CIImage, _ b: CIImage, _ p: CGFloat) -> CIImage {
  let d = CIFilter.dissolveTransition()
  d.inputImage = a; d.targetImage = b; d.time = Float(p)
  return d.outputImage!.cropped(to: full)
}

// Timeline: shot i holds for `hold`, then flows into shot i+1 over T seconds;
// the last flows back into the first, so the clip loops without a seam.
let starts = shots.indices.map { i in shots[..<i].reduce(0.0) { $0 + $1.hold + T } }
let length = shots.reduce(0.0) { $0 + $1.hold + T }

func render(_ time: Double) -> CIImage {
  let i = starts.lastIndex { $0 <= time + 1e-9 }!
  let j = (i + 1) % shots.count
  let s = shots[i], n = shots[j]
  let t = time - starts[i]
  let push = 1 + (s.zoom - 1) * CGFloat(t / (s.hold + T))
  if t <= s.hold {
    return layer(s, t: t, scale: push, dx: 0, alpha: 1).composited(over: backgrounds[i])
  }
  // Flow: the current shot drifts left, shrinks and fades; the next comes in
  // from the right, growing from slightly small to full size.
  let p = ease((t - s.hold) / T)
  let out = layer(s, t: t, scale: push * (1 - 0.12 * p), dx: -side * 0.42 * p, alpha: 1 - p)
  let inn = layer(n, t: 0, scale: 0.88 + 0.12 * p, dx: side * 0.42 * (1 - p), alpha: p)
  return inn.composited(over: out).composited(over: mix(backgrounds[i], backgrounds[j], p))
}

// MARK: output

let args = CommandLine.arguments
let sheetDir = args.firstIndex(of: "--sheet").map { args[$0 + 1] }
let outURL = URL(fileURLWithPath: "public/og/works.mp4")
try? FileManager.default.removeItem(at: outURL)
let writer = try! AVAssetWriter(outputURL: outURL, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: S, AVVideoHeightKey: S,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 2_200_000,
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
  if let dir = sheetDir, f % (fps / 2) == 0 || f % fps == 26 {
    try! ctx.writeJPEGRepresentation(of: img, to: URL(fileURLWithPath: "\(dir)/\(String(format: "%03d", f)).jpg"),
                                     colorSpace: srgb, options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: 0.6])
  }
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }; done.wait()
guard writer.status == .completed else { print("failed:", writer.error!); exit(1) }

// Poster for clients that only read og:image (1.91:1): the first shot over its backdrop.
let pw: CGFloat = 1200, ph: CGFloat = 630
let first = shots[0]
let bgK = pw / side
let posterBg = backgrounds[0].transformed(by: .init(scaleX: bgK, y: bgK))
  .transformed(by: .init(translationX: 0, y: (ph - pw) / 2))
let fgK = ph * 0.92 / (side * first.fill)
let fg = layer(first, t: 2.0, scale: 1, dx: 0, alpha: 1)  // once the screen has filled in
  .transformed(by: .init(translationX: -side / 2, y: -side / 2)).transformed(by: .init(scaleX: fgK, y: fgK))
  .transformed(by: .init(translationX: pw / 2, y: ph / 2))
try! ctx.writeJPEGRepresentation(of: fg.composited(over: posterBg).cropped(to: CGRect(x: 0, y: 0, width: pw, height: ph)),
                                 to: URL(fileURLWithPath: "public/og/cover.jpg"), colorSpace: srgb,
                                 options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: 0.85])
print(String(format: "ok: %d frames, %.1f s", total, length))
