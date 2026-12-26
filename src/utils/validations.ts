import type { Candidate, Vacancy } from "../types/models";

export function isValidEmail(email: string): boolean {
	if (typeof email !== "string") {
		return false;
	}

	const trimmedEmail = email.trim();
	const atIndex = trimmedEmail.indexOf("@");
	const lastAtIndex = trimmedEmail.lastIndexOf("@");
	const dotIndex = trimmedEmail.lastIndexOf(".");

	return (
		atIndex > 0 &&
		atIndex === lastAtIndex &&
		dotIndex > atIndex + 1 &&
		dotIndex < trimmedEmail.length - 1 &&
		!/\s/.test(trimmedEmail)
	);
}

export function validateCandidate(candidate: Candidate): { valid: boolean; errors: string[] } {
	const errors: string[] = [];
	const value: unknown = candidate;
	const isObject = typeof value === "object" && value !== null;
	const record = isObject ? value as Record<string, unknown> : undefined;
	const yearsOfExperience = record?.yearsOfExperience;
	const currentSalary = record?.currentSalary;
	const expectedSalary = record?.expectedSalary;
	const skills = record?.skills;
	const email = record?.email;
	const phone = record?.phone;

	if (
		typeof yearsOfExperience !== "number" ||
		!Number.isFinite(yearsOfExperience) ||
		yearsOfExperience < 0 ||
		yearsOfExperience > 50
	) {
		errors.push("La experiencia debe estar entre 0 y 50 años.");
	}

	if (typeof currentSalary !== "number" || !Number.isFinite(currentSalary) || currentSalary <= 0) {
		errors.push("El salario actual debe ser un número finito mayor que 0.");
	}

	if (typeof expectedSalary !== "number" || !Number.isFinite(expectedSalary) || expectedSalary <= 0) {
		errors.push("El salario esperado debe ser un número finito mayor que 0.");
	}

	if (!Array.isArray(skills) || !skills.some((skill: unknown) => typeof skill === "string" && skill.trim().length > 0)) {
		errors.push("El candidato debe indicar al menos una habilidad.");
	}

	if (typeof email !== "string" || !isValidEmail(email)) {
		errors.push("El email no tiene un formato válido.");
	}

	if (typeof phone !== "string" || phone.trim().length === 0) {
		errors.push("El teléfono no puede estar vacío.");
	}

	return { valid: errors.length === 0, errors };
}

export function validateVacancy(vacancy: Vacancy): { valid: boolean; errors: string[] } {
	const errors: string[] = [];
	const value: unknown = vacancy;
	const isObject = typeof value === "object" && value !== null;
	const record = isObject ? value as Record<string, unknown> : undefined;
	const requiredSkills = record?.requiredSkills;
	const minYearsExperience = record?.minYearsExperience;
	const maxYearsExperience = record?.maxYearsExperience;
	const salaryRangeMin = record?.salaryRangeMin;
	const salaryRangeMax = record?.salaryRangeMax;

	if (!Array.isArray(requiredSkills) || !requiredSkills.some((skill: unknown) => typeof skill === "string" && skill.trim().length > 0)) {
		errors.push("La vacante debe indicar al menos una habilidad requerida.");
	}

	if (typeof minYearsExperience !== "number" || !Number.isFinite(minYearsExperience) || minYearsExperience < 0) {
		errors.push("La experiencia mínima debe ser un número finito igual o mayor que 0.");
	}

	if (
		typeof maxYearsExperience !== "number" ||
		!Number.isFinite(maxYearsExperience) ||
		typeof minYearsExperience !== "number" ||
		!Number.isFinite(minYearsExperience) ||
		maxYearsExperience < minYearsExperience
	) {
		errors.push("La experiencia máxima debe ser finita e igual o mayor que la mínima.");
	}

	if (typeof salaryRangeMin !== "number" || !Number.isFinite(salaryRangeMin) || salaryRangeMin <= 0) {
		errors.push("El salario mínimo debe ser un número finito mayor que 0.");
	}

	if (
		typeof salaryRangeMax !== "number" ||
		!Number.isFinite(salaryRangeMax) ||
		salaryRangeMax <= 0 ||
		typeof salaryRangeMin !== "number" ||
		!Number.isFinite(salaryRangeMin) ||
		salaryRangeMax < salaryRangeMin
	) {
		errors.push("El salario máximo debe ser finito e igual o mayor que el mínimo.");
	}

	return { valid: errors.length === 0, errors };
}
