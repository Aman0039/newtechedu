import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

type CertificateData = {
  CertificateNo: string;
  RegistrationNo: string;
  StudentName: string;
  FatherName: string;
  Course: string;
  IssueDate: string;
  Address: string;
};

const SHEET_ID = import.meta.env.VITE_GOOGLE_SHEET_ID;
const SHEET_NAME = import.meta.env.VITE_GOOGLE_SHEET_NAME;

const MAX_CERT_LENGTH = 15;
const VERIFY_COOLDOWN_MS = 3000;

/* ---------------- DATE FORMATTER ---------------- */
function formatDate(value: any): string {
  if (!value) return "-";

  if (typeof value === "string" && value.startsWith("Date(")) {
    const match = value.match(/Date\((\d+),(\d+),(\d+)\)/);
    if (match) {
      const year = match[1];
      const month = String(Number(match[2]) + 1).padStart(2, "0");
      const day = String(match[3]).padStart(2, "0");
      return `${day}-${month}-${year}`;
    }
  }

  if (typeof value === "object" && value.year !== undefined) {
    const day = String(value.day).padStart(2, "0");
    const month = String(value.month + 1).padStart(2, "0");
    return `${day}-${month}-${value.year}`;
  }

  return typeof value === "string" ? value : "-";
}

export default function VerifyCertificate() {
  const navigate = useNavigate();

  const [certNo, setCertNo] = useState("");
  const [result, setResult] = useState<CertificateData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [inputError, setInputError] = useState("");
  const [cooldown, setCooldown] = useState(false);

  const verifyCertificate = async () => {
    const cleanedCertNo = certNo.trim();
    if (!cleanedCertNo || inputError || cooldown) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const QUERY = encodeURIComponent(`
        SELECT A, B, C, D, E, F, G
        WHERE LOWER(A) = LOWER('${cleanedCertNo}')
        LIMIT 1
      `);

      const API_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${SHEET_NAME}&tq=${QUERY}`;

      const res = await fetch(API_URL);
      const text = await res.text();
      const json = JSON.parse(text.substring(47).slice(0, -2));
      const rows = json.table.rows;

      const certificates: CertificateData[] = rows.map((row: any) => ({
        CertificateNo: row.c[0]?.v?.toString().trim() ?? "",
        RegistrationNo: row.c[1]?.v ?? "",
        StudentName: row.c[2]?.v ?? "",
        FatherName: row.c[3]?.v ?? "",
        Course: row.c[4]?.v ?? "",
        IssueDate: formatDate(row.c[5]?.v),
        Address: row.c[6]?.v ?? "",
      }));

      const found = certificates.find(
        (c) => c.CertificateNo.toLowerCase() === cleanedCertNo.toLowerCase()
      );

      if (found) {
        setResult(found);
        setCooldown(true);
        setTimeout(() => setCooldown(false), VERIFY_COOLDOWN_MS);
      } else {
        setError("Certificate not found. Please verify the number.");
      }
    } catch {
      setError("Unable to verify certificate at the moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-stone-50 px-4 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="mx-auto max-w-5xl"
      >
        {/* ================= HEADER ================= */}
        <header className="text-center mb-12 sm:mb-16">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold">
            <span className="text-stone-900">New</span>{" "}
            <span className="bg-gradient-to-r from-stone-800 to-stone-600 bg-clip-text text-transparent">
              Tech
            </span>
          </h1>

          <p className="mt-2 text-sm sm:text-base font-semibold text-stone-600 italic">
            Computer Training Center
          </p>

          {/* ⭐ Fixed-height image to avoid CLS */}
          <div className="mt-10 flex justify-center">
            <img
              src="/images/certificate.proto.webp"
              alt="Certificate preview"
              loading="lazy"
              className="h-48 sm:h-56 md:h-64 w-auto rounded-xl shadow-md object-contain"
            />
          </div>

          <p className="mt-2 text-xs text-rose-500">
            Note: Original certificate layout may vary
          </p>

          <button
            onClick={() => navigate("/courses")}
            className="rounded-lg border border-none mt-4 cursor-pointer px-6 py-2.5 text-sm text-white transition bg-stone-800 hover:bg-stone-900"
          >
            View Courses
          </button>


        </header>

        {/* ================= VERIFY CARD ================= */}
        <div className="rounded-2xl bg-white border border-stone-200 shadow-sm p-6 sm:p-8">
          <div className="mx-auto max-w-md">
            <label className="block text-sm font-medium text-stone-700 mb-2">
              Certificate Number
            </label>

            <input
              type="text"
              placeholder="Enter certificate number"
              value={certNo}
              onChange={(e) => {
                const raw = e.target.value;
                const trimmed = raw.trim();

                if (!trimmed && raw.includes(" ")) {
                  setInputError("Certificate number cannot contain only spaces.");
                } else if (trimmed.length > MAX_CERT_LENGTH) {
                  setInputError(`Max ${MAX_CERT_LENGTH} characters allowed.`);
                } else {
                  setInputError("");
                }

                setCertNo(raw);
              }}
              className="w-full rounded-lg border border-stone-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />

            <p className="mt-2 min-h-[16px] text-xs text-red-600">
              {inputError}
            </p>

            <button
              onClick={verifyCertificate}
              disabled={loading || cooldown || !!inputError || !certNo.trim()}
              className="mt-4 w-full rounded-lg bg-stone-800 py-3 text-white font-medium transition hover:bg-stone-900 disabled:opacity-50"
            >
              {loading ? "Verifying..." : cooldown ? "Please wait..." : "Verify Certificate"}
            </button>
          </div>

          {/* ⭐ Error reserved space */}
          <p className="mt-6 min-h-[20px] text-center text-sm text-red-600">
            {error}
          </p>

          {/* ================= RESULT ================= */}
          <div className="min-h-[260px]">
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="border-t border-stone-200 pt-8"
                >
                  <h3 className="mb-6 text-lg font-semibold text-stone-800">
                    Verified Certificate Details
                  </h3>

                  {/* ⭐ Responsive grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                    <Detail label="Registration No." value={result.RegistrationNo} />
                    <Detail label="Certificate No." value={result.CertificateNo} />
                    <Detail label="Student Name" value={result.StudentName} />
                    <Detail label="Father's Name" value={result.FatherName} />
                    <Detail label="Course" value={result.Course} />
                    <Detail label="Issue Date" value={result.IssueDate} />
                    <Detail label="Address" value={result.Address} full />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ================= FOOTER ACTIONS ================= */}

      <div className="mt-10 text-center text-stone-600">
        <button
          onClick={() => navigate("/")}
          className="rounded-lg mt-4 cursor-pointer bg-stone-800 px-6 py-2.5 text-sm text-white transition hover:bg-stone-900"
          >
          Go to Home
         </button>
      </div>
    </motion.div>
    </section >
  );
}

/* ================= Helper ================= */
const Detail = ({
  label,
  value,
  full,
}: {
  label: string;
  value: string;
  full?: boolean;
}) => (
  <div className={full ? "sm:col-span-2" : ""}>
    <p className="text-xs uppercase tracking-wide text-stone-500">{label}</p>
    <p className="font-medium text-stone-800 break-words">{value || "-"}</p>
  </div>
);
