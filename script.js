const API_URL =
  "https://student-results-palestine.sha1987.chatgpt.site/api/results";

const form = document.querySelector("#lookup-form");
const input = document.querySelector("#university-number");
const resultRegion = document.querySelector("#result-region");
const submitButton = form.querySelector(".submitButton");

function normalizeUniversityNumber(value) {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

  return value
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
    .replace(/\D/g, "")
    .slice(0, 12);
}

function showError(title, message) {
  resultRegion.innerHTML = "";

  const wrapper = document.createElement("div");
  wrapper.className = "errorMessage";
  wrapper.setAttribute("role", "alert");

  const icon = document.createElement("span");
  icon.className = "messageIcon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "!";

  const copy = document.createElement("div");
  const heading = document.createElement("strong");
  const paragraph = document.createElement("p");
  heading.textContent = title;
  paragraph.textContent = message;
  copy.append(heading, paragraph);
  wrapper.append(icon, copy);
  resultRegion.append(wrapper);
}

function showResult(student) {
  resultRegion.innerHTML = "";
  const courses = Array.isArray(student.courses)
    ? student.courses
    : [
        {
          mark: student.mark,
          maxMark: student.maxMark,
          courseName: student.courseName,
        },
      ];

  const card = document.createElement("article");
  card.className = "resultCard";

  const header = document.createElement("div");
  header.className = "resultHeader";

  const identity = document.createElement("div");
  const kicker = document.createElement("span");
  const name = document.createElement("h2");
  const number = document.createElement("p");
  kicker.className = "resultKicker";
  kicker.textContent = "تم العثور على النتيجة";
  name.textContent = student.name;
  number.textContent = "الرقم الجامعي: " + student.universityNumber;
  identity.append(kicker, name, number);

  const courseCount = document.createElement("span");
  courseCount.className = "courseCount";
  courseCount.textContent = courses.length + " كورس";
  header.append(identity, courseCount);

  const body = document.createElement("div");
  body.className = "resultBody";

  courses.forEach((course) => {
    const maxMark = Number(course.maxMark) > 0 ? Number(course.maxMark) : 100;
    const passed = Number(course.mark) / maxMark >= 0.5;

    const courseResult = document.createElement("section");
    courseResult.className = "courseResult";

    const courseInfo = document.createElement("div");
    const courseLabel = document.createElement("span");
    const courseName = document.createElement("strong");
    courseInfo.className = "courseInfo";
    courseLabel.textContent = "اسم المساق";
    courseName.textContent = course.courseName || "اسم الكورس غير متوفر";
    courseInfo.append(courseLabel, courseName);

    const scoreBlock = document.createElement("div");
    const scoreLabel = document.createElement("span");
    const scoreValue = document.createElement("p");
    const mark = document.createElement("strong");
    const markScale = document.createElement("small");
    scoreBlock.className = "scoreBlock";
    scoreBlock.setAttribute(
      "aria-label",
      "العلامة " + course.mark + " من " + maxMark,
    );
    scoreLabel.textContent = "العلامة";
    mark.textContent = String(course.mark);
    markScale.textContent = " من " + maxMark;
    scoreValue.append(mark, markScale);
    scoreBlock.append(scoreLabel, scoreValue);

    const status = document.createElement("span");
    status.className = "passBadge" + (!passed ? " failed" : "");
    status.textContent = passed ? "ناجح" : "راسب";

    courseResult.append(courseInfo, scoreBlock, status);
    body.append(courseResult);
  });

  card.append(header, body);
  resultRegion.append(card);
}

input.addEventListener("input", () => {
  input.value = normalizeUniversityNumber(input.value);
  resultRegion.innerHTML = "";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const universityNumber = normalizeUniversityNumber(input.value);

  if (!universityNumber) {
    showError("الرقم مطلوب", "أدخل الرقم الجامعي أولاً للبحث عن النتيجة.");
    input.focus();
    return;
  }

  resultRegion.innerHTML = "";
  submitButton.disabled = true;
  submitButton.textContent = "جارٍ البحث...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ universityNumber }),
    });
    const data = await response.json();

    if (response.ok && data.student) {
      showResult(data.student);
      return;
    }

    if (response.status === 404) {
      showError(
        "الرقم غير موجود",
        "لم نجد نتيجة مرتبطة بهذا الرقم. تأكد من الرقم الجامعي وحاول مرة أخرى.",
      );
      return;
    }

    showError(
      "الخدمة غير متاحة",
      "تعذر الاتصال بقاعدة النتائج الآن. حاول مرة أخرى بعد قليل.",
    );
  } catch {
    showError(
      "تعذر الاتصال",
      "تحقق من اتصال الإنترنت ثم حاول مرة أخرى.",
    );
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'عرض النتيجة <span aria-hidden="true">←</span>';
  }
});
