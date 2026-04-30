    def _mock_generate(self, prompt: str, response_model: type) -> tuple[any, TokenUsage]:
        """Returns a mock response for testing when no keys are available."""
        from models import StructuredCV, TailoredWorkExperience
        mock_cv = StructuredCV(
            full_name="Mock Candidate",
            email="mock@example.com",
            summary="A highly skilled mock candidate with experience in providing testing data.",
            skills=["Testing", "Mocking", "Python", "React"],
            work_experience=[
                TailoredWorkExperience(
                    company="Mock Corp",
                    title="Senior Mock Engineer",
                    start_date="2020-01-01",
                    end_date="Present",
                    bullets=["Successfully mocked entire backend services.", "Improved test coverage by 100% using mock data."]
                )
            ],
            education=[],
            projects=[]
        )
        return mock_cv, TokenUsage(total_tokens=100, estimated_cost_usd=0.0)
