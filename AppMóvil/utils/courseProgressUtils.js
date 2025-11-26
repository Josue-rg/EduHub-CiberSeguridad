import { API_URL } from "../services/apiService";

export const getCourseProgress = async (studentId, courseId) => {
  try {
    const response = await fetch(
      `${API_URL}/students/${studentId}/courses/${courseId}/progress`
    );

    if (!response.ok) {
      throw new Error("Error al cargar el progreso del curso");
    }

    const progressData = await response.json();
    return progressData;
  } catch (error) {
    console.log("Error al obtener progreso:", error.message);
    return null;
  }
};

export const calculateSectionProgress = (sections, completedSections) => {
  if (!sections || sections.length === 0) return null;

  const currentSectionIndex = Math.min(
    completedSections || 0,
    sections.length - 1
  );
  const currentSection = sections[currentSectionIndex];

  if (!currentSection) return null;

  return {
    sectionNumber: currentSection.number,
    totalSections: sections.length,
    currentSectionIndex: currentSectionIndex + 1,
    progressPercentage: Math.round(
      ((currentSectionIndex + 1) / sections.length) * 100
    ),
  };
};

export const getCurrentSectionInfo = async (studentId, courseId, sections) => {
  try {
    const progressData = await getCourseProgress(studentId, courseId);
    if (!progressData) return null;

    const completedSections = progressData.completedSections || 0;
    return calculateSectionProgress(sections, completedSections);
  } catch (error) {
    console.log(
      "Error al obtener información de la sección actual:",
      error.message
    );
    return null;
  }
};
