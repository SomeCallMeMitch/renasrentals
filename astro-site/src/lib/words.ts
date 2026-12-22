// Wording that is about all the homes. Facts about one home belong in its
// EmDash record, never here.
export const WHY_A_HOUSE = [
	{
		title: "Private rooms, shared spaces",
		text: "Roommates can spread out between bedrooms, kitchens, living areas, patios, and outdoor space.",
	},
	{
		title: "Less crowded than a large building",
		text: "A house setting reduces everyday building traffic and gives groups a more personal home base near campus.",
	},
	{
		title: "Private-bedroom options",
		text: "Bedrooms, gourmet kitchens, parking, and common areas in upgraded homes near SDSU.",
	},
];

/** A question with a `topic` is also shown under "Good to know" on the details pages. */
export const QUESTIONS: { question: string; answer: string; topic?: string }[] = [
	{
		question: "How close are the properties to SDSU?",
		answer: "The 63rd Street properties are a 10 minute walk to campus near 63rd & Pontiac.",
	},
	{
		question: "Can two people share a bedroom?",
		answer: "Yes, we have doubles. Text Rena with your group size and preferred home to ask about current double-room options.",
	},
	{
		question: "How do I check availability and apply?",
		answer: "Text Rena with your group size, preferred home, and timing to get current options. Then use the Apply now link for the current TenantCloud application.",
	},
	{
		question: "Is parking available?",
		answer: "Private driveway parking is for tenants only and may be billed monthly per vehicle. Contact Rena’s Rentals for current parking terms.",
		topic: "Parking",
	},
	{
		question: "How do tenants pay utilities?",
		answer: "A designated tenant sets up gas, electric and Cox Cable and pays those directly. The landlord divides the water bill equally by the number of tenants and bills the house. Trash is added to the rent charge.",
		topic: "Utilities",
	},
	{
		question: "Are pets allowed?",
		answer: "Pets are considered based on breed, age, and training. Ask about current pet rent, agreement, and approval requirements.",
		topic: "Pets",
	},
];
