import sherpa_onnx as so,numpy as np
from scipy.signal import resample_poly
W='sherpa-onnx-whisper-small/small-';R=so.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='fr',task='transcribe',num_threads=2)
def asr(y,sr=44100):
    z=resample_poly(y,160,441) if sr==44100 else y
    s=R.create_stream();s.accept_waveform(16000,np.concatenate([np.zeros(4000),z,np.zeros(8000)]).astype(np.float32));R.decode_stream(s);return s.result.text.strip()
