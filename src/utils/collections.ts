import type { AvailabilityStatus, Candidate, SeniorityLevel } from "../types/models";

export function filterCandidatesBySkills(candidates: Candidate[], requiredSkills: string[]): Candidate[] {
	const normalizedRequiredSkills = requiredSkills.map((skill) => skill.toLowerCase());

	return candidates.filter((candidate) => {
		const candidateSkills = new Set(candidate.skills.map((skill) => skill.toLowerCase()));
		return normalizedRequiredSkills.every((skill) => candidateSkills.has(skill));
	});
}

export function filterCandidatesBySeniority(candidates: Candidate[], seniority: SeniorityLevel): Candidate[] {
	return candidates.filter((candidate) => candidate.seniority === seniority);
}

export function filterCandidatesByAvailability(
	candidates: Candidate[],
	availability: AvailabilityStatus[],
): Candidate[] {
	return candidates.filter((candidate) => availability.includes(candidate.availability));
}

export function sortCandidatesBySalary(candidates: Candidate[], order: "asc" | "desc"): Candidate[] {
	const direction = order === "asc" ? 1 : -1;
	return [...candidates].sort((left, right) => direction * (left.expectedSalary - right.expectedSalary));
}

export function sortCandidatesByExperience(candidates: Candidate[], order: "asc" | "desc"): Candidate[] {
	const direction = order === "asc" ? 1 : -1;
	return [...candidates].sort((left, right) => direction * (left.yearsOfExperience - right.yearsOfExperience));
}
