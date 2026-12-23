import {
  BinaryBitmap,
  HybridBinarizer,
  HTMLCanvasElementLuminanceSource,
  MultiFormatReader,
  BarcodeFormat,
  DecodeHintType,
} from '@zxing/library'

export function decode(canvas) {
  const reader = new MultiFormatReader()
  const hints = new Map([
    [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_8, BarcodeFormat.EAN_13, BarcodeFormat.UPC_A]],
    [DecodeHintType.TRY_HARDER, true],
  ])
  const source = new HTMLCanvasElementLuminanceSource(canvas)
  return reader.decode(new BinaryBitmap(new HybridBinarizer(source)), hints).getText()
}
