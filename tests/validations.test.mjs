import assert from "node:assert/strict";
import test from "node:test";
import { isValidEmail, validateCandidate, validateVacancy } from "../src/utils/validations.ts";

const candidate = {
	id: "candidate-1",
	fullName: "Ana Pérez",
	email: "ana.perez@example.com",
	phone: "+34 600 000 000",
	yearsOfExperience: 5,
	skills: ["TypeScript"],
	englishLevel: "B2",
	seniority: "Semi-Senior",
	currentSalary: 30000,
	expectedSalary: 35000,
	availability: "Immediate",
	location: "Valencia",
	remoteOnly: false,
	status: "Active",
};

const vacancy = {
	id: "vacancy-1",
	title: "Desarrollador TypeScript",
	companyName: "Nexova Solutions",
	requiredSkills: ["TypeScript"],
	preferredSkills: ["React"],
	minYearsExperience: 2,
	maxYearsExperience: 8,
	requiredEnglishLevel: "B2",
	requiredSeniority: "Semi-Senior",
	salaryRangeMin: 30000,
	salaryRangeMax: 50000,
	isRemote: true,
	location: "Valencia",
	status: "Open",
};

test("acepta ejemplos válidos y límites oficiales de experiencia", () => {
	assert.deepEqual(validateCandidate(candidate), { valid: true, errors: [] });
	assert.deepEqual(validateVacancy(vacancy), { valid: true, errors: [] });
	assert.equal(validateCandidate({ ...candidate, yearsOfExperience: 0 }).valid, true);
	assert.equal(validateCandidate({ ...candidate, yearsOfExperience: 50 }).valid, true);
	assert.equal(validateVacancy({ ...vacancy, minYearsExperience: 0, maxYearsExperience: 0 }).valid, true);
});

test("rechaza y acumula errores del candidato sin mutar los datos", () => {
	const invalidCandidate = {
		...candidate,
		email: "   ",
		phone: " \t",
		yearsOfExperience: Number.NaN,
		currentSalary: Number.POSITIVE_INFINITY,
		expectedSalary: 0,
		skills: [" ", "\t"],
	};
	const original = structuredClone(invalidCandidate);
	const result = validateCandidate(invalidCandidate);

	assert.equal(result.valid, false);
	assert.equal(result.errors.length, 6);
	assert.deepEqual(invalidCandidate, original);
	assert.equal(validateCandidate({ ...candidate, yearsOfExperience: -1 }).valid, false);
	assert.equal(validateCandidate({ ...candidate, yearsOfExperience: 51 }).valid, false);
});

test("valida rangos de vacante y rechaza números no finitos", () => {
	const invalidVacancy = {
		...vacancy,
		requiredSkills: [" "],
		minYearsExperience: Number.NEGATIVE_INFINITY,
		maxYearsExperience: Number.NaN,
		salaryRangeMin: -1,
		salaryRangeMax: Number.POSITIVE_INFINITY,
	};
	const original = structuredClone(invalidVacancy);
	const result = validateVacancy(invalidVacancy);

	assert.equal(result.valid, false);
	assert.equal(result.errors.length, 5);
	assert.deepEqual(invalidVacancy, original);
	assert.equal(validateVacancy({ ...vacancy, minYearsExperience: 5, maxYearsExperience: 4 }).valid, false);
	assert.equal(validateVacancy({ ...vacancy, salaryRangeMin: 50000, salaryRangeMax: 40000 }).valid, false);
});

test("el email comprueba @ y punto en posiciones básicas", () => {
	assert.equal(isValidEmail("ana@example.com"), true);
	assert.equal(isValidEmail(" ana@example.com "), true);
	assert.equal(isValidEmail("ana.example.com"), false);
	assert.equal(isValidEmail("ana@localhost"), false);
	assert.equal(isValidEmail("@example.com"), false);
	assert.equal(isValidEmail("ana@exa mple.com"), false);
	assert.equal(isValidEmail(null), false);
	assert.equal(isValidEmail(undefined), false);
	assert.equal(isValidEmail(42), false);
});

test("las validaciones manejan objetos ausentes y campos con tipos inesperados", () => {
	for (const invalid of [null, undefined, "candidate", 42]) {
		assert.equal(validateCandidate(invalid).valid, false);
		assert.equal(validateVacancy(invalid).valid, false);
	}
	assert.equal(validateCandidate({ ...candidate, skills: [null, 3] }).valid, false);
	assert.equal(validateCandidate({ ...candidate, phone: null }).valid, false);
	assert.equal(validateVacancy({ ...vacancy, requiredSkills: [null, 3] }).valid, false);
	assert.equal(validateVacancy({ ...vacancy, salaryRangeMax: 0, salaryRangeMin: -1 }).valid, false);
	assert.equal(validateVacancy({ ...vacancy, salaryRangeMax: Number.POSITIVE_INFINITY, salaryRangeMin: 1 }).valid, false);
	assert.equal(validateVacancy({ ...vacancy, salaryRangeMax: "100", salaryRangeMin: 1 }).valid, false);
});
