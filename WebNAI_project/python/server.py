from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import data_analysis

app = Flask(__name__)
CORS(app)

# 파일 업로드를 처리하는 엔드포인트
@app.route("/upload", methods=["POST"])
def upload_data():
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No file provided."}), 400

    result = data_analysis.column_info(file)
    return jsonify(result)

# 분석 요청을 처리하는 엔드포인트
@app.route("/analyze", methods=["POST"])
def analyze_data():
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No file provided."}), 400
    method = request.form.get("method")
    if not method:
        return jsonify({"error": "No analysis method provided."}), 400
    features = request.form.get("features")
    features = json.loads(features) if features else [] # JSON 문자열을 Python 리스트로 변환
    target = request.form.get("target")

    result = data_analysis.analyze(file, method, features, target)
    return jsonify(result)

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
