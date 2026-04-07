import axios from "axios";
import FormData from "form-data";
import fs from "fs";

/**
 * Sends a classroom image to the YOLO + ArcFace face recognition API.
 *
 * The API returns:
 * {
 *   "num_faces": 36,
 *   "faces": [
 *     { "face_no": 1, "bbox": [...], "identity": "21", "cos_sim": 0.7296 },
 *     { "face_no": 2, "bbox": [...], "identity": "Unknown", "cos_sim": 0 },
 *     ...
 *   ]
 * }
 *
 * We normalise this into:
 * { recognized_students: [{ student_id: "21", confidence: 0.7296 }] }
 *
 * - "Unknown" faces are filtered out
 * - Duplicate identities are deduplicated (highest cos_sim kept)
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
    form.append("file", fs.createReadStream(imagePath));

    const response = await axios.post(apiUrl, form, {
      headers: {
        ...form.getHeaders(),
      },
      timeout: 120000, // 120 s — Modal cold-starts can be slow
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    const data = response.data;

    if (!data.faces || !Array.isArray(data.faces)) {
      console.warn("⚠️  Face Recognition API returned unexpected shape:", data);
      return { recognized_students: [] };
    }

    console.log(
      `🔍 API detected ${data.num_faces || data.faces.length} face(s)`
    );

    // Filter out "Unknown" faces and deduplicate — keep highest cos_sim per identity
    const bestByIdentity = {};
    for (const face of data.faces) {
      const id = String(face.identity).trim();

      // Skip unknown / unidentified faces
      if (id === "Unknown" || id === "unknown" || id === "") continue;

      const sim = Number(face.cos_sim) || 0;
      if (!bestByIdentity[id] || sim > bestByIdentity[id]) {
        bestByIdentity[id] = sim;
      }
    }

    const recognized_students = Object.entries(bestByIdentity).map(
      ([id, sim]) => ({
        student_id: id, // This is the last-digits identity, e.g. "21", "4"
        confidence: sim,
      })
    );

    console.log(
      `✅ ${recognized_students.length} unique student(s) recognized`
    );

    return { recognized_students };
  } catch (error) {
    if (error.response) {
      console.error(
        "❌ Face Recognition API error:",
        error.response.status,
        error.response.data
      );
    } else if (error.code === "ECONNREFUSED" || error.code === "ECONNABORTED") {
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
