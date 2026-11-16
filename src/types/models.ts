export interface Client {
	id: string;
	name: string;
	taxId: string;
}

export type ClientRequestContact =
	| { email: string; phone?: string }
	| { email?: string; phone: string };

export interface ClientRequest {
	id: string;
	clientId: string;
	contact: ClientRequestContact;
}

export interface GrossAnnualSalaryRangeEur {
	minimumGrossAnnualEur: number;
	maximumGrossAnnualEur: number;
}

export interface Vacancy {
	id: string;
	clientRequestId: string;
	title: string;
	positionsToFill: number;
	salaryRange: GrossAnnualSalaryRangeEur;
}

export interface Candidate {
	id: string;
	fullName: string;
}

export type ApplicationStatus =
	| "underReview"
	| "finalist"
	| "hired"
	| "rejected";

export interface Application {
	id: string;
	candidateId: string;
	vacancyId: string;
	status: ApplicationStatus;
}
