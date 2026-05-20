#!/usr/bin/env python3
"""Dynamic quantization for ONNX models using ONNX Runtime.
Usage:
  python ml/onnx/quantize_dynamic.py /path/in.onnx /path/out_int8.onnx
Refs: https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html
"""
import sys
from onnxruntime.quantization import quantize_dynamic, QuantType

def main():
    if len(sys.argv) < 3:
        print("Usage: quantize_dynamic.py <in.onnx> <out.onnx>")
        sys.exit(1)
    model_input, model_output = sys.argv[1], sys.argv[2]
    quantize_dynamic(model_input, model_output, weight_type=QuantType.QInt8)
    print("Saved:", model_output)

if __name__ == "__main__":
    main()
