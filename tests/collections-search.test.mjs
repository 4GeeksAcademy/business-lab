import assert from "node:assert/strict";
import test from "node:test";
import {
	filterCandidatesByAvailability,
	filterCandidatesBySeniority,
	filterCandidatesBySkills,
	sortCandidatesByExperience,
	sortCandidatesBySalary,
} from "../src/utils/collections.ts";
import {
	binarySearchCandidateBySalary,
	findCandidateByEmail,
	findCandidateById,
} from "../src/utils/search.ts";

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

const candidatesWithRepeatedSalary = [
	{ ...sampleCandidates[0], expectedSalary: 2800 },
	sampleCandidates[1],
	{ ...sampleCandidates[2], expectedSalary: 2800 },
];

test("filtra habilidades exigiendo coincidencia completa, sin distinguir mayúsculas", () => {
	assert.deepEqual(filterCandidatesBySkills(sampleCandidates, ["typescript", "POSTGRESQL"]).map((c) => c.id), ["C-2024-0451", "C-2024-0453"]);
	assert.deepEqual(filterCandidatesBySkills(sampleCandidates, ["React", "AWS"]).map((c) => c.id), []);
	assert.deepEqual(filterCandidatesBySkills(sampleCandidates, []).map((c) => c.id), sampleCandidates.map((c) => c.id));
	assert.deepEqual(filterCandidatesBySkills([], ["React"]), []);
});

test("filtra seniority y cualquiera de varias disponibilidades", () => {
	assert.deepEqual(filterCandidatesBySeniority(sampleCandidates, "Senior").map((c) => c.id), ["C-2024-0453"]);
	assert.deepEqual(filterCandidatesByAvailability(sampleCandidates, ["Immediate", "2 weeks"]).map((c) => c.id), ["C-2024-0452", "C-2024-0453"]);
	assert.deepEqual(filterCandidatesByAvailability(sampleCandidates, []), []);
});

test("ordena salarios esperados y experiencia en ambos sentidos sin mutar entrada", () => {
	const originalIds = sampleCandidates.map((c) => c.id);
	assert.deepEqual(sortCandidatesBySalary(sampleCandidates, "asc").map((c) => c.expectedSalary), [2800, 4200, 6500]);
	assert.deepEqual(sortCandidatesBySalary(sampleCandidates, "desc").map((c) => c.expectedSalary), [6500, 4200, 2800]);
	assert.deepEqual(sortCandidatesByExperience(sampleCandidates, "asc").map((c) => c.yearsOfExperience), [3, 5, 8]);
	assert.deepEqual(sortCandidatesByExperience(sampleCandidates, "desc").map((c) => c.yearsOfExperience), [8, 5, 3]);
	assert.deepEqual(sampleCandidates.map((c) => c.id), originalIds);
	assert.deepEqual(sortCandidatesBySalary(candidatesWithRepeatedSalary, "asc").map((c) => c.expectedSalary), [2800, 2800, 2800]);
	assert.deepEqual(sortCandidatesBySalary([], "asc"), []);
});

test("las búsquedas lineales devuelven candidato o null y email ignora mayúsculas", () => {
	assert.equal(findCandidateById(sampleCandidates, "C-2024-0452"), sampleCandidates[1]);
	assert.equal(findCandidateById(sampleCandidates, "missing"), null);
	assert.equal(findCandidateByEmail(sampleCandidates, "maria.gonzalez@email.com"), sampleCandidates[0]);
	assert.equal(findCandidateByEmail(sampleCandidates, "Maria.Gonzalez@email.com"), sampleCandidates[0]);
	assert.equal(findCandidateByEmail(sampleCandidates, "MARIA.GONZALEZ@EMAIL.COM"), sampleCandidates[0]);
	assert.equal(findCandidateByEmail(sampleCandidates, "mArIa.GoNzAlEz@eMaIl.cOm"), sampleCandidates[0]);
	assert.equal(findCandidateByEmail([], "nobody@email.com"), null);
	assert.equal(findCandidateById([], "missing"), null);
});

test("búsqueda binaria ubica primer, último, centro y salarios repetidos", () => {
	const sorted = sortCandidatesBySalary(sampleCandidates, "asc");
	assert.equal(sorted[binarySearchCandidateBySalary(sorted, 2800)].expectedSalary, 2800);
	assert.equal(sorted[binarySearchCandidateBySalary(sorted, 4200)].expectedSalary, 4200);
	assert.equal(sorted[binarySearchCandidateBySalary(sorted, 6500)].expectedSalary, 6500);
	assert.equal(binarySearchCandidateBySalary(sorted, 9999), -1);
	const repeatedSorted = sortCandidatesBySalary(candidatesWithRepeatedSalary, "asc");
	assert.equal(repeatedSorted[binarySearchCandidateBySalary(repeatedSorted, 2800)].expectedSalary, 2800);
});

test("búsqueda binaria maneja arrays vacíos y unitarios", () => {
	assert.equal(binarySearchCandidateBySalary([], 100), -1);
	const one = [sampleCandidates[0]];
	assert.equal(binarySearchCandidateBySalary(one, 4200), 0);
	assert.equal(binarySearchCandidateBySalary(one, 3000), -1);
});
