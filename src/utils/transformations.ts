import type {
	Candidate,
	CandidateStatus,
	ProcessStage,
	SelectionProcess,
	SeniorityLevel,
	Vacancy,
} from "../types/models";

const SENIORITY_LEVELS: SeniorityLevel[] = ["Junior", "Semi-Senior", "Senior", "Lead", "Executive"];
const ENGLISH_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2", "Native"] as const;

export function calculateCandidateScore(candidate: Candidate, vacancy: Vacancy): number {
	const candidateSkills = new Set(candidate.skills.map((skill) => skill.toLowerCase()));
	const requiredSkills = new Set(vacancy.requiredSkills.map((skill) => skill.toLowerCase()));
	const preferredSkills = new Set(vacancy.preferredSkills.map((skill) => skill.toLowerCase()));
	const matchedRequiredCount = [...requiredSkills].filter((skill) => candidateSkills.has(skill)).length;
	const matchedPreferredCount = [...preferredSkills].filter((skill) => candidateSkills.has(skill)).length;

	let skillScore = 0;
	if (requiredSkills.size > 0 && matchedRequiredCount === requiredSkills.size) {
		skillScore = 40;
	} else if (requiredSkills.size > 0 && matchedRequiredCount / requiredSkills.size >= 0.5) {
		skillScore = 20;
	}
	skillScore = Math.min(40, skillScore + Math.min(20, matchedPreferredCount * 10));

	let experienceScore = 0;
	if (candidate.yearsOfExperience >= vacancy.minYearsExperience && candidate.yearsOfExperience <= vacancy.maxYearsExperience) {
		experienceScore = 20;
	} else {
		const distance = candidate.yearsOfExperience < vacancy.minYearsExperience
			? vacancy.minYearsExperience - candidate.yearsOfExperience
			: candidate.yearsOfExperience - vacancy.maxYearsExperience;
		if (distance > 0 && distance <= 2) {
			experienceScore = 10;
		}
	}

	const candidateSeniorityIndex = SENIORITY_LEVELS.indexOf(candidate.seniority);
	const vacancySeniorityIndex = SENIORITY_LEVELS.indexOf(vacancy.requiredSeniority);
	const seniorityDistance = Math.abs(candidateSeniorityIndex - vacancySeniorityIndex);
	const seniorityScore = seniorityDistance === 0 ? 15 : seniorityDistance === 1 ? 7 : 0;

	const candidateEnglishIndex = ENGLISH_LEVELS.indexOf(candidate.englishLevel);
	const requiredEnglishIndex = ENGLISH_LEVELS.indexOf(vacancy.requiredEnglishLevel);
	const englishScore = candidateEnglishIndex >= requiredEnglishIndex ? 15 : 0;

	let salaryScore = 0;
	if (candidate.expectedSalary >= vacancy.salaryRangeMin && candidate.expectedSalary <= vacancy.salaryRangeMax) {
		salaryScore = 10;
	} else if (
		candidate.expectedSalary > vacancy.salaryRangeMax &&
		candidate.expectedSalary <= vacancy.salaryRangeMax * 1.2
	) {
		salaryScore = 5;
	}

	return Math.max(0, Math.min(100, skillScore + experienceScore + seniorityScore + englishScore + salaryScore));
}

export function rankCandidatesForVacancy(
	candidates: Candidate[],
	vacancy: Vacancy,
): Array<{ candidate: Candidate; score: number }> {
	return candidates
		.map((candidate) => ({ candidate, score: calculateCandidateScore(candidate, vacancy) }))
		.sort((left, right) => right.score - left.score);
}

export function groupCandidatesBySeniority(candidates: Candidate[]): Record<SeniorityLevel, Candidate[]> {
	const groups: Record<SeniorityLevel, Candidate[]> = {
		Junior: [],
		"Semi-Senior": [],
		Senior: [],
		Lead: [],
		Executive: [],
	};

	for (const candidate of candidates) {
		groups[candidate.seniority].push(candidate);
	}

	return groups;
}

export function countCandidatesByStatus(candidates: Candidate[]): Record<CandidateStatus, number> {
	const counts: Record<CandidateStatus, number> = {
		Active: 0,
		"In process": 0,
		Hired: 0,
		Inactive: 0,
	};

	for (const candidate of candidates) {
		counts[candidate.status] += 1;
	}

	return counts;
}

export function calculateAverageSalary(candidates: Candidate[]): number {
	if (candidates.length === 0) {
		return 0;
	}

	const totalSalary = candidates.reduce((total, candidate) => total + candidate.expectedSalary, 0);
	return Math.round((totalSalary / candidates.length) * 100) / 100;
}

export function findTopSkills(candidates: Candidate[], topN: number): Array<{ skill: string; count: number }> {
	const counts = new Map<string, { skill: string; count: number }>();

	for (const candidate of candidates) {
		const candidateSkills = new Set(candidate.skills.map((skill) => skill.toLowerCase()));
		for (const normalizedSkill of candidateSkills) {
			const existing = counts.get(normalizedSkill);
			if (existing) {
				existing.count += 1;
			} else {
				const skill = candidate.skills.find((item) => item.toLowerCase() === normalizedSkill) ?? normalizedSkill;
				counts.set(normalizedSkill, { skill, count: 1 });
			}
		}
	}

	return [...counts.values()]
		.sort((left, right) => {
			if (left.count !== right.count) {
				return right.count - left.count;
			}

			const leftSkill = left.skill.toLowerCase();
			const rightSkill = right.skill.toLowerCase();
			return leftSkill < rightSkill ? -1 : leftSkill > rightSkill ? 1 : 0;
		})
		.slice(0, Math.max(0, Math.floor(topN)));
}

export function calculateVacancyFillRate(processes: SelectionProcess[]): number {
	if (processes.length === 0) {
		return 0;
	}

	const hiredCount = processes.filter((process) => process.stage === ("Hired" satisfies ProcessStage)).length;
	return Math.round((hiredCount / processes.length) * 100 * 100) / 100;
}
