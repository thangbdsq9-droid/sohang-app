# Che mặt người trong ảnh tin đăng

1. `pip install opencv-python-headless pillow`, tải model YuNet: https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx
2. `python3 -I dl.py <data.json> anh cdn.chotot.com` (và `daitheky.net`) để tải ảnh.
3. `python3 -I detect.py yunet.onnx anh faces.json` để dò mặt.
4. `python3 -I apply.py faces.json anh <data.json> <ra.json>`: bỏ ảnh selfie (mặt > 3% khung hình, căn còn ảnh khác), làm mờ mặt còn lại.

Dữ liệu và ảnh tải về không đưa vào git.
