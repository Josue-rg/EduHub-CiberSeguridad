import React, { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { URL_API } from '../../constants';

const CategoriesGetAll = `${URL_API}/categoryCourses`;
const CourseSave = `${URL_API}/courses`;
const CourseContentSave = `${URL_API}/courseContents`;
const QuestionSave = `${URL_API}/questions`;
const AnswerSave = `${URL_API}/answers`;

const CreateCourseContent = () => {
  const [courseForm, setCourseForm] = useState({
    title: "",
    category_course_id: "",
    price: "",
    date_start: "",
    date_end: "",
    description: "",
    photo: null,
    status: "true",
    approved: false,
    finished: false,
    cupo: "",
  });
  const [categories, setCategories] = useState([]);
  const [formStep, setFormStep] = useState(1);
  const [chapters, setChapters] = useState([]);
  const [forwardChapters, setForwardChapters] = useState([]);
  const [currentChapter, setCurrentChapter] = useState({
    section_number: 1,
    chapter_number: 1,
    video_url: "",
    description: "",
    questions: [
      {
        question_text: "",
        answers: [
          { answer_text: "", is_correct: true },
          { answer_text: "", is_correct: false },
          { answer_text: "", is_correct: false },
          { answer_text: "", is_correct: false },
        ],
      },
    ],
  });
  useEffect(() => {
    const fetchCategories = async () => {
      const response = await axios.get(CategoriesGetAll);
      setCategories(response.data);
    };

    fetchCategories();
  }, []);
  const handleCourseInputChange = (e) => {
    const { name, value } = e.target;
    setCourseForm({
      ...courseForm,
      [name]: value,
    });
  };
  const handleChapterInputChange = (e) => {
    const { name, value } = e.target;

    setCurrentChapter({
      ...currentChapter,
      [name]: value,
    });
    if (name === "section_number") {
      setCurrentChapter((prevChapter) => ({
        ...prevChapter,
        section_number: parseInt(value),
        chapter_number: 1,
      }));
    }
  };
  const handleQuestionChange = (index, value) => {
    const updatedQuestions = [...currentChapter.questions];
    updatedQuestions[index].question_text = value;
    setCurrentChapter({
      ...currentChapter,
      questions: updatedQuestions,
    });
  };
  const handleAnswerChange = (questionIndex, answerIndex, value) => {
    const updatedQuestions = [...currentChapter.questions];
    const isCorrect =
      updatedQuestions[questionIndex].answers[answerIndex].is_correct;
    updatedQuestions[questionIndex].answers[answerIndex] = {
      answer_text: value,
      is_correct: isCorrect,
    };
    setCurrentChapter({
      ...currentChapter,
      questions: updatedQuestions,
    });
  };
  const toggleAnswerCorrectness = (questionIndex, answerIndex) => {
    const updatedQuestions = [...currentChapter.questions];
    updatedQuestions[questionIndex].answers.forEach((answer, idx) => {
      answer.is_correct = idx === answerIndex;
    });
    setCurrentChapter({
      ...currentChapter,
      questions: updatedQuestions,
    });
  };

  const uploadVideo = async (file) => {
    if (!file) {
      toast.error("Por favor selecciona un archivo de video");
      return;
    }

    // Validar el tipo de archivo
    const allowedTypes = ["video/mp4", "video/webm", "video/ogg"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Solo se permiten archivos de video (MP4, WebM, OGG)");
      return;
    }

    // Validar el tamaño del archivo (máximo 500MB)
    const maxSize = 500 * 1024 * 1024; // 500MB en bytes
    if (file.size > maxSize) {
      toast.error("El archivo es demasiado grande. El tamaño máximo es 500MB");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        `${URL_API}/videos/upload`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            toast.info(`Subiendo video: ${percentCompleted}%`);
          },
        }
      );

      toast.success("Video subido exitosamente");
      setCurrentChapter((prev) => ({
        ...prev,
        video_url: response.data,
      }));
    } catch (error) {
      console.error("Error al subir video:", error);
      toast.error("Error al subir el video. Por favor intenta nuevamente");
    }
  };
  const handleVideoFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      uploadVideo(file);
    }
  };

  const addQuestion = () => {
    if (currentChapter.questions.length >= 4) {
      return;
    }

    const newQuestion = {
      question_text: "",
      answers: [
        { answer_text: "", is_correct: true },
        { answer_text: "", is_correct: false },
        { answer_text: "", is_correct: false },
        { answer_text: "", is_correct: false },
      ],
    };

    setCurrentChapter({
      ...currentChapter,
      questions: [...currentChapter.questions, newQuestion],
    });
  };
  const removeQuestion = (index) => {
    setCurrentChapter((prevChapter) => ({
      ...prevChapter,
      questions: prevChapter.questions.filter((_, qIndex) => qIndex !== index),
    }));
  };
  const validateCourseForm = () => {
    const today = new Date().toISOString().split("T")[0];

    if (
      !courseForm.title ||
      !courseForm.category_course_id ||
      !courseForm.price ||
      !courseForm.date_start ||
      !courseForm.date_end ||
      !courseForm.description ||
      !courseForm.photo ||
      !courseForm.cupo
    ) {
      toast.warning("Favor de completar todos los campos");
      return false;
    }

    if (courseForm.price <= 0) {
      toast.warning("El precio del curso no puede ser menor o igual a 0");
      return false;
    }

    if (courseForm.price < 99) {
      toast.warning("El precio minímo del curso es de $99.00.");
      return false;
    }

    if (courseForm.cupo <= 0) {
      toast.warning("El cupo del curso no puede ser menor o igual a 0");
      return false;
    }

    if (courseForm.date_start < today) {
      toast.warning("La fecha de inicio debe ser mayor a la fecha actual.");
      return false;
    }

    if (courseForm.date_end < courseForm.date_start) {
      toast.warning(
        "La fecha de finalización debe ser posterior a la fecha de inicio."
      );
      return false;
    }

    return true;
  };
  const validateChapterForm = () => {
    if (
      !currentChapter.section_number ||
      !currentChapter.chapter_number ||
      !currentChapter.description
    ) {
      toast.warning("Por favor completa todos los campos");
      return false;
    }

    if (!currentChapter.video_url) {
      toast.warning("Por favor sube un video para el capítulo");
      return false;
    }

    if (currentChapter.section_number <= 0) {
      toast.warning("El numero de sección no puede ser menor o igual a 0.");
      return false;
    }

    if (currentChapter.chapter_number <= 0) {
      toast.warning("El numero de capitulo no puede ser menor o igual a 0.");
      return false;
    }

    const hasContent = currentChapter.questions.some((question) => {
      if (question.question_text.trim()) {
        const validAnswers = question.answers.filter((answer) =>
          answer.answer_text.trim()
        ).length;
        return validAnswers >= 2;
      }
      return false;
    });

    if (!hasContent) {
      toast.warning(
        "Favor de agregar al menos 1 pregunta con sus 4 opciones de respuesta en la sección de 'Preguntas'."
      );
      return false;
    }

    // Verificar que cada pregunta tenga una respuesta correcta
    const hasCorrectAnswers = currentChapter.questions.every((question) => {
      if (question.question_text.trim()) {
        return question.answers.some((answer) => answer.is_correct);
      }
      return true;
    });

    if (!hasCorrectAnswers) {
      toast.warning(
        "Cada pregunta debe tener una respuesta correcta seleccionada."
      );
      return false;
    }

    return true;
  };
  const continueToChapters = () => {
    if (validateCourseForm()) {
      setFormStep(2);
      setForwardChapters([]);
    }
  };
  const addChapterAndContinue = () => {
    if (validateChapterForm()) {
      setChapters([...chapters, currentChapter]);
      setForwardChapters([]);
      setCurrentChapter({
        section_number: currentChapter.section_number,
        chapter_number: currentChapter.chapter_number + 1,
        video_url: "",
        description: "",
        questions: [
          {
            question_text: "",
            answers: [
              { answer_text: "", is_correct: true },
              { answer_text: "", is_correct: false },
              { answer_text: "", is_correct: false },
              { answer_text: "", is_correct: false },
            ],
          },
        ],
      });
    }
  };
  const addNewSection = () => {
    if (validateChapterForm()) {
      setChapters([...chapters, currentChapter]);
      setForwardChapters([]);

      setCurrentChapter({
        section_number: currentChapter.section_number + 1,
        chapter_number: 1,
        video_url: "",
        description: "",
        questions: [
          {
            question_text: "",
            answers: [
              { answer_text: "", is_correct: true },
              { answer_text: "", is_correct: false },
              { answer_text: "", is_correct: false },
              { answer_text: "", is_correct: false },
            ],
          },
        ],
      });
    }
  };
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setCourseForm((prevState) => ({
        ...prevState,
        photo: file,
      }));
    }
  };
  const clearForm = () => {
    setCourseForm({
      title: "",
      category_course_id: "",
      price: "",
      date_start: "",
      date_end: "",
      description: "",
      photo: null,
      status: "true",
      approved: false,
      finished: false,
      cupo: "",
    });
    setChapters([]);
    setForwardChapters([]);
    setCurrentChapter({
      section_number: 1,
      chapter_number: 1,
      video_url: "",
      description: "",
      questions: [
        {
          question_text: "",
          answers: [
            { answer_text: "", is_correct: true },
            { answer_text: "", is_correct: false },
            { answer_text: "", is_correct: false },
            { answer_text: "", is_correct: false },
          ],
        },
      ],
    });
    setFormStep(1);
  };
  const goToPreviousChapter = () => {
    if (chapters.length > 0) {
      setForwardChapters([currentChapter, ...forwardChapters]);
      const previousChapter = chapters[chapters.length - 1];
      const updatedChapters = chapters.slice(0, -1);
      setChapters(updatedChapters);
      setCurrentChapter(previousChapter);
    } else {
      setFormStep(1);
    }
  };
  const goToNextChapter = () => {
    if (forwardChapters.length > 0) {
      setChapters([...chapters, currentChapter]);
      const nextChapter = forwardChapters[0];
      const updatedForwardChapters = forwardChapters.slice(1);
      setForwardChapters(updatedForwardChapters);
      setCurrentChapter(nextChapter);
    }
  };
  const saveCourse = async () => {
    if (!validateChapterForm()) {
      return;
    }

    const instructorId = JSON.parse(localStorage.getItem("userId"));
    const allChapters = [...chapters, currentChapter, ...forwardChapters];

    const formData = new FormData();
    formData.append("title", courseForm.title);
    formData.append("price", Number(courseForm.price));
    formData.append("dateStart", courseForm.date_start);
    formData.append("dateEnd", courseForm.date_end);
    formData.append("description", courseForm.description);
    formData.append("status", courseForm.status === true);
    formData.append("approved", courseForm.approved);
    formData.append("categoryId", Number(courseForm.category_course_id));
    formData.append("instructorId", instructorId);
    formData.append("completed", courseForm.completed == null);
    formData.append("cupo", Number(courseForm.cupo));

    if (courseForm.photo) {
      formData.append("photo", courseForm.photo);
    }

    try {
      const response = await axios.post(CourseSave, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      const courseId = response.data.id;

      for (const chapter of allChapters) {
        const courseContentData = {
          sectionNumber: chapter.section_number,
          chapterNumber: chapter.chapter_number,
          videoUrl: chapter.video_url,
          description: chapter.description || "",
          course: {
            id: courseId,
          },
        };

        const savedContent = await axios.post(
          CourseContentSave,
          courseContentData
        );
        const contentId = savedContent.data.id;

        for (const question of chapter.questions) {
          if (question.question_text) {
            const questionData = {
              questionText: question.question_text,
              courseContent: {
                id: contentId,
              },
            };
            const savedQuestion = await axios.post(QuestionSave, questionData);
            const questionId = savedQuestion.data.id;

            for (const answer of question.answers) {
              if (answer.answer_text) {
                const answerData = {
                  answerText: answer.answer_text,
                  correct: answer.is_correct,
                  question: {
                    id: questionId,
                  },
                };

                await axios.post(AnswerSave, answerData);
              }
            }
          }
        }
      }

      toast.success("Curso creado exitosamente! 🚀");
      clearForm();
    } catch (error) {
      toast.error("Error al crear el curso. Por favor intenta nuevamente.");
    }
  };
  const FormContentCourse = (
    <div className="formulario-curso">
      <div className="formulario-header">
        <div className="campo-formulario">
          <label className="textoCrear" htmlFor="title">
            Título
          </label>
          <input
            type="text"
            className="input-campo"
            name="title"
            value={courseForm.title}
            onChange={handleCourseInputChange}
          />
        </div>
        <div className="campo-formulario">
          <label htmlFor="category_course_id" className="textoCrear">
            Categoría
          </label>
          <select
            className="input-campo"
            name="category_course_id"
            value={courseForm.category_course_id}
            onChange={handleCourseInputChange}
          >
            <option value="">Selecciona una categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="formulario-fechas">
        <div className="campo-formulario">
          <label className="textoCrear" htmlFor="price">
            Precio
          </label>
          <input
            type="number"
            className="input-campo"
            name="price"
            value={courseForm.price}
            onChange={handleCourseInputChange}
          />
        </div>
        <div className="campo-formulario">
          <label className="textoCrear" htmlFor="cupo">
            Cupo
          </label>
          <input
            type="number"
            className="input-campo"
            name="cupo"
            value={courseForm.cupo}
            onChange={handleCourseInputChange}
          />
        </div>
        <div className="campo-formulario">
          <label htmlFor="date_start" className="textoCrear">
            Fecha de inicio
          </label>
          <input
            type="date"
            className="input-campo"
            name="date_start"
            value={courseForm.date_start}
            onChange={handleCourseInputChange}
          />
        </div>
        <div className="campo-formulario">
          <label className="textoCrear" htmlFor="date_end">
            Fecha de finalización
          </label>
          <input
            type="date"
            className="input-campo"
            name="date_end"
            value={courseForm.date_end}
            onChange={handleCourseInputChange}
          />
        </div>
      </div>

      <div className="campo-formulario">
        <label className="textoCrear" htmlFor="description">
          Descripción
        </label>
        <textarea
          className="input-textarea"
          rows="6"
          name="description"
          value={courseForm.description}
          onChange={handleCourseInputChange}
        />
      </div>
      <div className="campo-formulario">
        <label className="textoCrear" htmlFor="photo">
          Subir imagen
        </label>
        <div
          className="upload-area"
          onClick={() => document.getElementById("fileInput").click()}
        >
          <input
            id="fileInput"
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          <div className="upload-icon">
            <svg
              width="50"
              height="50"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 20V8M12 8L6 14M12 8L18 14"
                stroke="#000"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
                stroke="#000"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <button
            className="upload-button"
            type="button"
            onClick={() => document.getElementById("fileInput").click()}
          >
            Elegir el archivo desde el ordenador
          </button>
        </div>
        {courseForm.photo && (
          <p className="file-name">{courseForm.photo.name}</p>
        )}
      </div>
      <div className="buttons-container">
        <button className="btncancelar" onClick={clearForm}>
          Limpiar
        </button>
        <button className="btncontinuar" onClick={continueToChapters}>
          Continuar
        </button>
      </div>
    </div>
  );
  const FormContentChapters = (
    <div className="formulario-capitulo">
      <div className="formulario-header">
        <div className="campo-formulario">
          <label htmlFor="section_number" className="textoCrear">
            Sección
          </label>
          <input
            type="number"
            className="input-campo"
            name="section_number"
            value={currentChapter.section_number}
            disabled={true}
            style={{ backgroundColor: "#f0f0f0" }}
            onChange={handleChapterInputChange}
            min="1"
          />
        </div>
        <div className="campo-formulario">
          <label htmlFor="chapter_number" className="textoCrear">
            Capítulo
          </label>
          <input
            type="number"
            className="input-campo"
            name="chapter_number"
            value={currentChapter.chapter_number}
            disabled={true}
            style={{ backgroundColor: "#f0f0f0" }}
          />
        </div>
      </div>

      <div className="campo-video">
        <div style={{ marginTop: "10px" }}>
          <label htmlFor="videoUpload" className="textoCrear">
            Subir video
          </label>
          <div className="form-group">
            <input
              type="file"
              className="form-control"
              id="video"
              key={
                currentChapter.section_number +
                "-" +
                currentChapter.chapter_number
              }
              accept="video/mp4,video/webm,video/ogg"
              onChange={handleVideoFileChange}
              style={{ padding: "10px", fontSize: "16px" }}
            />
            <small className="form-text text-muted">
              Formatos permitidos: MP4, WebM, OGG. Tamaño máximo: 500MB
            </small>
          </div>
        </div>
      </div>

      <div className="campo-descripcion">
        <label className="textoCrear" htmlFor="description">
          Descripción del capítulo
        </label>
        <textarea
          className="input-textarea"
          rows="3"
          name="description"
          value={currentChapter.description}
          onChange={handleChapterInputChange}
          placeholder="Descripción del capítulo"
        />
      </div>

      <div className="seccion-preguntas">
        <h4>Preguntas</h4>
        {currentChapter.questions.map((question, qIndex) => (
          <div
            key={qIndex}
            className="pregunta-container"
            style={{
              marginBottom: "20px",
              padding: "10px",
              border: "1px solid #ddd",
              borderRadius: "4px",
            }}
          >
            <div className="campo-formulario">
              <input
                type="text"
                placeholder="Agrega una pregunta"
                className="input-campo"
                style={{ fontWeight: "bold" }}
                value={question.question_text}
                onChange={(e) => handleQuestionChange(qIndex, e.target.value)}
              />
            </div>
            <div>
              <div className="respuesta-container">
                {question.answers.map((answer, aIndex) => (
                  <div
                    key={aIndex}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      width: "50%",
                      marginBottom: "10px",
                    }}
                  >
                    <input
                      type="text"
                      className="input-campo"
                      placeholder={`Respuesta ${aIndex + 1}${
                        aIndex === 0 ? " (Correcta)" : ""
                      }`}
                      value={answer.answer_text}
                      onChange={(e) =>
                        handleAnswerChange(qIndex, aIndex, e.target.value)
                      }
                      style={{ width: "100%" }}
                    />
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => removeQuestion(qIndex)}
              style={{
                backgroundColor: "red",
                color: "white",
                padding: "5px",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Eliminar Pregunta
            </button>
          </div>
        ))}
      </div>

      <button
        className="btn-agregar-pregunta"
        onClick={addQuestion}
        style={{
          display: "flex",
          alignItems: "center",
          padding: "8px 16px",
          backgroundColor: "#2196F3",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
          marginBottom: "20px",
        }}
      >
        Agregar otra pregunta
        <span
          style={{
            marginLeft: "5px",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          +
        </span>
      </button>

      <div
        className="buttons-container"
        style={{ display: "flex", justifyContent: "space-between" }}
      >
        <button className="btn-cancelar" onClick={goToPreviousChapter}>
          Volver
        </button>

        {forwardChapters.length > 0 && (
          <button className="btn-cancelar" onClick={goToNextChapter}>
            Siguiente
          </button>
        )}

        <button
          className="btn-agregar"
          style={{
            padding: "10px 20px",
            backgroundColor: "#54345a",
            color: "white",
            border: "none",
            borderRadius: "4px",
          }}
          onClick={addChapterAndContinue}
        >
          Nuevo Capítulo
        </button>

        <button
          className="btn-nueva-seccion"
          style={{
            padding: "10px 20px",
            backgroundColor: "#54345a",
            color: "white",
            border: "none",
            borderRadius: "4px",
          }}
          onClick={addNewSection}
        >
          Nueva Sección
        </button>

        <button className="btn-finalizar" onClick={saveCourse}>
          Finalizar
        </button>
      </div>
    </div>
  );
  return (
    <main className="CursoMain">
      <ToastContainer />
      <div className="Superior">
        <h4 className="textoCrearCurs">¡Listo para crear un nuevo curso!</h4>
      </div>
      <div className="Medio">
        {formStep === 1 ? FormContentCourse : FormContentChapters}
      </div>
      <style jsx>{`
        .correct-radio {
          width: 20px;
          height: 20px;
          margin-right: 10px;
          cursor: pointer;
        }
        .answer-row {
          display: flex;
          align-items: center;
          margin-bottom: 10px;
        }
        .video-name {
          font-weight: 500;
          color: #54345a;
          margin-top: 10px;
          padding: 8px;
          background-color: #f8f9fa;
          border-radius: 4px;
          border: 1px solid #e9ecef;
        }
      `}</style>
    </main>
  );
};
export default CreateCourseContent;
