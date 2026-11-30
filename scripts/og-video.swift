import AVFoundation
import CoreImage
import CoreImage.CIFilterBuiltins
import ImageIO
import UniformTypeIdentifiers

// Builds the link-preview clip (public/og/works.mp4) and its poster (public/og/cover.jpg).
// swiftc -O scripts/og-video.swift -o /tmp/og-video && /tmp/og-video public/og/works.mp4 public/og/cover.jpg 1.2 \
//   public/images/home/{fintrack-card-v2,7pr-card-v2,rentag-card,linky-card-v2}.png
let args = CommandLine.arguments
let outURL = URL(fileURLWithPath: args[1])
let posterURL = URL(fileURLWithPath: args[2])
let perSlide = Double(args[3])!
let paths = Array(args[4...])
let W = 1200, H = 630, fps: Int32 = 30
let ctx = CIContext()
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
let rect = CGRect(x: 0, y: 0, width: W, height: H)

func frame(_ path: String) -> CIImage {
  let img = CIImage(contentsOf: URL(fileURLWithPath: path))!
  let e = img.extent
  // Background: same image, cover-scaled, blurred and darkened.
  let cover = max(CGFloat(W) / e.width, CGFloat(H) / e.height) * 1.1
  var bg = img.transformed(by: .init(scaleX: cover, y: cover))
  bg = bg.transformed(by: .init(translationX: (CGFloat(W) - bg.extent.width) / 2 - bg.extent.minX,
                                y: (CGFloat(H) - bg.extent.height) / 2 - bg.extent.minY))
  bg = bg.clampedToExtent().applyingGaussianBlur(sigma: 40)
  let dim = CIFilter.colorControls(); dim.inputImage = bg; dim.brightness = -0.25; dim.saturation = 1.1
  bg = dim.outputImage!.cropped(to: rect)
  // Foreground: whole card, fitted with a margin.
  let fit = min(CGFloat(W) * 0.9 / e.width, CGFloat(H) * 0.9 / e.height)
  var fg = img.transformed(by: .init(scaleX: fit, y: fit))
  fg = fg.transformed(by: .init(translationX: (CGFloat(W) - fg.extent.width) / 2 - fg.extent.minX,
                                y: (CGFloat(H) - fg.extent.height) / 2 - fg.extent.minY))
  return fg.composited(over: bg).cropped(to: rect)
}

let frames = paths.map(frame)
try? FileManager.default.removeItem(at: outURL)
let writer = try! AVAssetWriter(outputURL: outURL, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 1_500_000,
                                    AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel],
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H])
writer.shouldOptimizeForNetworkUse = true
writer.add(input); writer.startWriting(); writer.startSession(atSourceTime: .zero)
let perFrames = Int(perSlide * Double(fps))
var n: Int64 = 0
for f in frames {
  for _ in 0..<perFrames {
    while !input.isReadyForMoreMediaData { usleep(1000) }
    var pb: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
    ctx.render(f, to: pb!, bounds: rect, colorSpace: cs)
    adaptor.append(pb!, withPresentationTime: CMTime(value: n, timescale: fps)); n += 1
  }
}
input.markAsFinished()
let sem = DispatchSemaphore(value: 0)
writer.finishWriting { sem.signal() }; sem.wait()
if writer.status != .completed { print("failed", writer.error!); exit(1) }
try! ctx.writeJPEGRepresentation(of: frames[0], to: posterURL, colorSpace: cs,
  options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: 0.85])
print("ok", n, "frames")
