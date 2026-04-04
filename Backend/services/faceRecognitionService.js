import axios from "axios";
import FormData from "form-data";
import fs from "fs";

/**
 * Sends a classroom image to the YOLO + ArcFace face recognition API.
 *
 * @param   {string} imagePath  Absolute or relative path to saved image file
 * @returns {Promise<{ recognized_students: Array<{ student_id: string, confidence: number }> }>}
 */
const sendImageToRecognitionAPI = async (imagePath) => {
  const apiUrl = process.env.FACE_RECOGNITION_API_URL;

  if (!apiUrl) {
    throw new Error(
      "FACE_RECOGNITION_API_URL is not defined in environment variables"
    );
  }

  try {
    const form = new FormData();
    form.append("image", fs.createReadStream(imagePath));

    const response = await axios.post(apiUrl, form, {
      headers: {
        ...form.getHeaders(),
      },
      timeout: 60000, // 60 s — face recognition can be slow
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    // Normalise response — the API returns { recognized_students: [...] }
    const data = response.data;

    if (!data.recognized_students || !Array.isArray(data.recognized_students)) {
      console.warn("⚠️  Face Recognition API returned unexpected shape:", data);
      return { recognized_students: [] };
    }

    return {
      recognized_students: data.recognized_students.map((s) => ({
        student_id: String(s.student_id),
        confidence: Number(s.confidence) || 0,
      })),
    };
  } catch (error) {
    if (error.response) {
      console.error(
        "❌ Face Recognition API error:",
        error.response.status,
        error.response.data
      );
    } else if (error.code === "ECONNREFUSED") {
      console.error(
        "❌ Face Recognition API is not reachable at",
        apiUrl
      );
    } else {
      console.error("❌ Face Recognition API request failed:", error.message);
    }
    throw new Error("Face recognition service unavailable");
  }
};

export default sendImageToRecognitionAPI;
