"use client";

import { FormEvent, useState } from "react";

type CourseResult = {
  mark: number;
  maxMark: number;
  courseName: string;
};

type StudentRecord = {
  universityNumber: string;
  name: string;
  courses: CourseResult[];
};

function getMaxMark(course: CourseResult) {
  return course.maxMark > 0 ? course.maxMark : 100;
}

function hasPassed(course: CourseResult) {
  return course.mark / getMaxMark(course) >= 0.5;
}

function normalizeUniversityNumber(value: string) {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

  return value
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
    .replace(/\D/g, "")
    .slice(0, 12);
}

export default function Home() {
  const [universityNumber, setUniversityNumber] = useState("");
  const [result, setResult] = useState<StudentRecord | null>(null);
  const [message, setMessage] = useState("");
  const [searchedNumber, setSearchedNumber] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedNumber = normalizeUniversityNumber(universityNumber);

    if (!normalizedNumber) {
      setResult(null);
      setSearchedNumber("");
      setMessage("أدخل الرقم الجامعي أولاً للبحث عن النتيجة.");
      return;
    }

    setSearchedNumber(normalizedNumber);
    setResult(null);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ universityNumber: normalizedNumber }),
      });
      const data = (await response.json()) as {
        student?: StudentRecord;
        error?: string;
      };

      if (response.ok && data.student) {
        setResult(data.student);
        return;
      }

      if (response.status === 404) {
        setMessage(
          "لم نجد نتيجة مرتبطة بهذا الرقم. تأكد من الرقم الجامعي وحاول مرة أخرى.",
        );
        return;
      }

      setMessage("تعذر الاتصال بقاعدة النتائج الآن. حاول مرة أخرى بعد قليل.");
    } catch {
      setMessage("تعذر الاتصال بقاعدة النتائج الآن. تحقق من الإنترنت وحاول مجددًا.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="siteShell">
      <header className="siteHeader">
        <div className="headerInner">
          <div className="institutionBlock">
            <img
              className="institutionLogo"
              src="/engineering-faculty-logo.png"
              alt="شعار كلية الهندسة وتكنولوجيا المعلومات"
            />
            <div className="institutionText">
              <strong>كلية الهندسة وتكنولوجيا المعلومات</strong>
              <span>جامعة الأزهر - غزة</span>
            </div>
          </div>

          <span className="institutionDivider" aria-hidden="true" />

          <div className="institutionBlock secondaryInstitution">
            <img
              className="institutionLogo"
              src="/fateh-youth-logo.png"
              alt="شعار حركة الشبيبة الفتحاوية"
            />
            <div className="institutionText">
              <strong>حركة الشبيبة الفتحاوية</strong>
              <span>جامعة الأزهر</span>
            </div>
          </div>
        </div>
      </header>

      <div className="brandLine" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <section className="serviceHeader">
        <div className="serviceHeaderInner">
          <div className="serviceTitle">
            <span>الخدمات الإلكترونية</span>
            <h1>نظام نتائج الطلبة</h1>
          </div>
          <div className="serviceStatus">
            <span aria-hidden="true" />
            الخدمة متاحة
          </div>
        </div>
      </section>

      <section className="workspace" id="main-content">
        <section className="lookupPanel" aria-labelledby="lookup-title">
          <div className="panelHeading">
            <span className="sectionCode" aria-hidden="true">01</span>
            <div>
              <span className="eyebrow">الاستعلام الإلكتروني</span>
              <h2 id="lookup-title">الاستعلام عن النتيجة</h2>
              <p>أدخل رقمك الجامعي كما هو مسجّل في كشف النتائج.</p>
            </div>
          </div>

          <form className="lookupForm" onSubmit={handleSubmit} noValidate>
            <div className="lookupControls">
              <div className="fieldGroup">
                <label htmlFor="university-number">الرقم الجامعي</label>
                <div className="inputWrap">
                  <input
                    id="university-number"
                    name="university-number"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="أدخل الرقم الجامعي"
                    value={universityNumber}
                    onChange={(event) => {
                      setUniversityNumber(normalizeUniversityNumber(event.target.value));
                      if (message) setMessage("");
                    }}
                    aria-describedby="number-help"
                  />
                  <span className="inputBadge" aria-hidden="true">#</span>
                </div>
                <small id="number-help">
                  يمكن استخدام الأرقام العربية أو الإنجليزية.
                </small>
              </div>

              <button className="submitButton" type="submit" disabled={loading}>
                {loading ? "جارٍ البحث..." : "عرض النتيجة"}
              </button>
            </div>
            <p className="databaseNote">
              <span aria-hidden="true">✓</span>
              يتم الاستعلام مباشرة من قاعدة النتائج المعتمدة.
            </p>
          </form>

          <div className="resultRegion" aria-live="polite" aria-atomic="true">
            {message && (
              <div className="errorMessage" role="alert">
                <span className="messageIcon" aria-hidden="true">!</span>
                <div>
                  <strong>{searchedNumber ? "الرقم غير موجود" : "الرقم مطلوب"}</strong>
                  <p>{message}</p>
                </div>
              </div>
            )}

            {result && (
              <article className="resultCard">
                <div className="resultHeader">
                  <div>
                    <span className="resultKicker">تم العثور على النتيجة</span>
                    <h2>{result.name}</h2>
                    <p>الرقم الجامعي: <bdi>{result.universityNumber}</bdi></p>
                  </div>
                  <span className="courseCount">
                    {result.courses.length} كورس
                  </span>
                </div>

                <div className="resultBody">
                  {result.courses.map((course) => {
                    const maxMark = getMaxMark(course);
                    const passed = hasPassed(course);

                    return (
                      <section className="courseResult" key={course.courseName}>
                        <div className="courseInfo">
                          <span>اسم المساق</span>
                          <strong>{course.courseName}</strong>
                        </div>
                        <div className="scoreBlock" aria-label={"العلامة " + course.mark + " من " + maxMark}>
                          <span>العلامة</span>
                          <p><strong>{course.mark}</strong><small> من {maxMark}</small></p>
                        </div>
                        <span className={"passBadge " + (!passed ? "failed" : "")}>
                          {passed ? "ناجح" : "راسب"}
                        </span>
                      </section>
                    );
                  })}
                </div>
              </article>
            )}
          </div>
        </section>
      </section>

      <footer className="footer">
        <p>© 2026 نظام نتائج الطلبة</p>
        <p>كلية الهندسة وتكنولوجيا المعلومات | حركة الشبيبة الفتحاوية</p>
      </footer>
    </main>
  );
}
