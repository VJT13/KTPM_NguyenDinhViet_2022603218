export const aiService = {
    async generateVocabQuiz(content: string) {
        // Basic mock implementation for Vocab Echo
        console.log("Generating vocab quiz for:", content);
        return {
            questions: [
                {
                    id: 1,
                    word: "Example",
                    definition: "A representative form or pattern.",
                    audioUrl: ""
                }
            ]
        };
    }
};

export default aiService;
