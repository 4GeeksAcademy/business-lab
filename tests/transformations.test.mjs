import assert from "node:assert/strict";
import test from "node:test";
import {
	calculateAverageSalary,
	calculateCandidateScore,
	calculateVacancyFillRate,
	countCandidatesByStatus,
	findTopSkills,
	groupCandidatesBySeniority,
	rankCandidatesForVacancy,
} from "../src/utils/transformations.ts";

const sampleCandidates = [
	{
		id: "C-2024-0451", fullName: "María González", email: "maria.gonzalez@email.com", phone: "+56912345678",
		yearsOfExperience: 5, skills: ["TypeScript", "React", "Node.js", "PostgreSQL"], englishLevel: "B2",
		seniority: "Semi-Senior", currentSalary: 3500, expectedSalary: 4200, availability: "1 month",
		location: "Valencia, España", remoteOnly: false, status: "Active",
	},
	{
		id: "C-2024-0452", fullName: "Juan Pérez", email: "juan.perez@email.com", phone: "+56987654321",
		yearsOfExperience: 3, skills: ["JavaScript", "React", "CSS", "HTML"], englishLevel: "B1",
		seniority: "Junior", currentSalary: 2200, expectedSalary: 2800, availability: "Immediate",
		location: "Miami, Florida, Estados Unidos", remoteOnly: true, status: "Active",
	},
	{
		id: "C-2024-0453", fullName: "Carolina Silva", email: "carolina.silva@email.com", phone: "+56911223344",
		yearsOfExperience: 8, skills: ["TypeScript", "Node.js", "PostgreSQL", "Docker", "AWS"], englishLevel: "C1",
		seniority: "Senior", currentSalary: 5500, expectedSalary: 6500, availability: "2 weeks",
		location: "Valencia, España", remoteOnly: false, status: "Active",
	},
];

const sampleVacancy = {
	id: "V-2024-0892", title: "Senior Full-Stack Developer", companyName: "TechCorp Solutions",
	requiredSkills: ["TypeScript", "React", "Node.js"], preferredSkills: ["PostgreSQL", "Docker"],
	minYearsExperience: 4, maxYearsExperience: 8, requiredEnglishLevel: "B2", requiredSeniority: "Senior",
	salaryRangeMin: 5000, salaryRangeMax: 7000, isRemote: true, location: "Remote", status: "Open",
};

const candidateWith = (candidate, overrides) => ({ ...candidate, ...overrides });
const vacancyWith = (overrides) => ({ ...sampleVacancy, ...overrides });

test("scoring oficial: resultados de ejemplo calculados independientemente", () => {
	// María: 40 habilidades + 20 experiencia + 7 seniority + 15 inglés + 0 salario = 82.
	// Juan: 0 habilidades + 10 experiencia + 0 seniority + 0 inglés + 0 salario = 10.
	// Carolina: 40 habilidades + 20 experiencia + 15 seniority + 15 inglés + 10 salario = 100.
	assert.deepEqual(sampleCandidates.map((candidate) => calculateCandidateScore(candidate, sampleVacancy)), [82, 10, 100]);
});

test("scoring de habilidades, coincidencia completa/parcial, caso y duplicados", () => {
	const baseCandidate = candidateWith(sampleCandidates[0], { skills: ["TYPESCRIPT", "React", "react", "PostgreSQL", "Docker"] });
	assert.equal(calculateCandidateScore(baseCandidate, vacancyWith({
		requiredSkills: ["typescript", "REACT"], preferredSkills: ["postgresql", "POSTGRESQL", "docker"],
	})), 82); // Habilidades 40; resto suma 42.
	assert.equal(calculateCandidateScore(candidateWith(baseCandidate, { skills: ["typescript", "React"] }), vacancyWith({
		requiredSkills: ["typescript", "React", "Node.js", "PostgreSQL"], preferredSkills: [],
	})), 62); // Habilidades 20; resto suma 42.
	assert.equal(calculateCandidateScore(candidateWith(baseCandidate, { skills: ["React"] }), vacancyWith({
		requiredSkills: ["TypeScript", "React", "Node.js"], preferredSkills: [],
	})), 42); // Menos de la mitad: 0; resto suma 42.
	assert.equal(calculateCandidateScore(baseCandidate, vacancyWith({ requiredSkills: [], preferredSkills: [] })), 42);
});

test("scoring de experiencia: rango inclusivo y distancias 0, 1, 2 y >2", () => {
	const noOtherPoints = vacancyWith({ requiredSkills: [], preferredSkills: [], requiredSeniority: "Executive", requiredEnglishLevel: "Native", salaryRangeMin: 1, salaryRangeMax: 1 });
	const candidate = candidateWith(sampleCandidates[0], { seniority: "Junior", englishLevel: "A1", expectedSalary: 0 });
	for (const years of [4, 8]) assert.equal(calculateCandidateScore(candidateWith(candidate, { yearsOfExperience: years }), noOtherPoints), 20);
	for (const years of [3, 9]) assert.equal(calculateCandidateScore(candidateWith(candidate, { yearsOfExperience: years }), noOtherPoints), 10);
	for (const years of [1, 11]) assert.equal(calculateCandidateScore(candidateWith(candidate, { yearsOfExperience: years }), noOtherPoints), 0);
});

test("scoring de seniority e inglés sigue el orden oficial", () => {
	const candidate = candidateWith(sampleCandidates[0], { skills: [], yearsOfExperience: -10, expectedSalary: 0 });
	const neutralVacancy = vacancyWith({ requiredSkills: ["absent"], preferredSkills: [], minYearsExperience: 0, maxYearsExperience: 0, salaryRangeMin: 100, salaryRangeMax: 200 });
	assert.equal(calculateCandidateScore(candidateWith(candidate, { seniority: "Senior", englishLevel: "B2" }), vacancyWith({ ...neutralVacancy, requiredSeniority: "Senior", requiredEnglishLevel: "B2" })), 30);
	assert.equal(calculateCandidateScore(candidateWith(candidate, { seniority: "Semi-Senior", englishLevel: "C1" }), vacancyWith({ ...neutralVacancy, requiredSeniority: "Senior", requiredEnglishLevel: "B2" })), 22);
	assert.equal(calculateCandidateScore(candidateWith(candidate, { seniority: "Junior", englishLevel: "B1" }), vacancyWith({ ...neutralVacancy, requiredSeniority: "Senior", requiredEnglishLevel: "B2" })), 0);
	assert.equal(calculateCandidateScore(candidateWith(candidate, { englishLevel: "Native" }), vacancyWith({ ...neutralVacancy, requiredSeniority: "Executive", requiredEnglishLevel: "C2" })), 15);
});

test("scoring salarial y límites porcentuales exactos", () => {
	const neutralVacancy = vacancyWith({ requiredSkills: ["absent"], preferredSkills: [], minYearsExperience: 100, maxYearsExperience: 100, requiredSeniority: "Executive", requiredEnglishLevel: "Native", salaryRangeMin: 5000, salaryRangeMax: 7000 });
	const neutralCandidate = candidateWith(sampleCandidates[0], { skills: [], yearsOfExperience: 0, seniority: "Junior", englishLevel: "A1" });
	assert.equal(calculateCandidateScore(candidateWith(neutralCandidate, { expectedSalary: 5000 }), neutralVacancy), 10);
	assert.equal(calculateCandidateScore(candidateWith(neutralCandidate, { expectedSalary: 7000 }), neutralVacancy), 10);
	assert.equal(calculateCandidateScore(candidateWith(neutralCandidate, { expectedSalary: 8400 }), neutralVacancy), 5);
	assert.equal(calculateCandidateScore(candidateWith(neutralCandidate, { expectedSalary: 8400.01 }), neutralVacancy), 0);
	assert.equal(calculateCandidateScore(candidateWith(neutralCandidate, { expectedSalary: 4999.99 }), neutralVacancy), 0);
});

test("ranking es descendente, estable en empates, cubre vacío y no muta", () => {
	const tiedCandidates = [sampleCandidates[1], sampleCandidates[0], sampleCandidates[2]];
	const originalIds = tiedCandidates.map((candidate) => candidate.id);
	const ranked = rankCandidatesForVacancy(tiedCandidates, sampleVacancy);
	assert.deepEqual(ranked.map((item) => item.score), [100, 82, 10]);
	assert.deepEqual(rankCandidatesForVacancy([], sampleVacancy), []);
	const tieVacancy = vacancyWith({ requiredSkills: [], preferredSkills: [], minYearsExperience: 100, maxYearsExperience: 100, requiredSeniority: "Executive", requiredEnglishLevel: "Native", salaryRangeMin: 100000, salaryRangeMax: 200000 });
	const tieInput = [sampleCandidates[1], sampleCandidates[0]];
	assert.deepEqual(rankCandidatesForVacancy(tieInput, tieVacancy).map((item) => item.candidate.id), tieInput.map((item) => item.id));
	assert.deepEqual(tiedCandidates.map((candidate) => candidate.id), originalIds);
});

test("agrupa todos los niveles y cuenta todos los estados, incluidos los vacíos", () => {
	const candidates = [
		candidateWith(sampleCandidates[0], { seniority: "Semi-Senior", status: "Active" }),
		candidateWith(sampleCandidates[1], { seniority: "Junior", status: "Hired" }),
		candidateWith(sampleCandidates[2], { seniority: "Senior", status: "Inactive" }),
	];
	const groups = groupCandidatesBySeniority(candidates);
	assert.deepEqual(Object.keys(groups), ["Junior", "Semi-Senior", "Senior", "Lead", "Executive"]);
	assert.deepEqual(groups.Junior.map((candidate) => candidate.id), ["C-2024-0452"]);
	assert.deepEqual(groups.Lead, []);
	assert.deepEqual(countCandidatesByStatus(candidates), { Active: 1, "In process": 0, Hired: 1, Inactive: 1 });
	assert.deepEqual(groupCandidatesBySeniority([]), { Junior: [], "Semi-Senior": [], Senior: [], Lead: [], Executive: [] });
	assert.deepEqual(countCandidatesByStatus([]), { Active: 0, "In process": 0, Hired: 0, Inactive: 0 });
});

test("promedio usa expectedSalary, redondea dos decimales y devuelve cero vacío", () => {
	assert.equal(calculateAverageSalary(sampleCandidates), 4500);
	assert.equal(calculateAverageSalary([candidateWith(sampleCandidates[0], { expectedSalary: 10.005 })]), 10.01);
	assert.equal(calculateAverageSalary([]), 0);
});

test("top skills cuenta candidatos una vez, une variantes de caso y desempata determinísticamente", () => {
	const candidates = [
		candidateWith(sampleCandidates[0], { skills: ["React", "React", "TypeScript"] }),
		candidateWith(sampleCandidates[1], { skills: ["react", "CSS"] }),
		candidateWith(sampleCandidates[2], { skills: ["typescript", "CSS"] }),
	];
	assert.deepEqual(findTopSkills(candidates, 10), [
		{ skill: "CSS", count: 2 },
		{ skill: "React", count: 2 },
		{ skill: "TypeScript", count: 2 },
	]);
	assert.deepEqual(findTopSkills(candidates, 0), []);
	assert.deepEqual(findTopSkills([], 3), []);
});

test("fill rate cuenta procesos Hired sobre total (no puestos), redondea y vacío da cero", () => {
	const processes = [
		{ stage: "Hired" }, { stage: "Hired" }, { stage: "Offer" },
	];
	assert.equal(calculateVacancyFillRate(processes), 66.67);
	assert.equal(calculateVacancyFillRate([{ stage: "Hired" }, { stage: "Rejected" }]), 50);
	assert.equal(calculateVacancyFillRate([]), 0);
});
