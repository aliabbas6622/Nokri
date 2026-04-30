import asyncio
import os
from agents.redflag_agent import scan_jd
from dotenv import load_dotenv

load_dotenv()

async def main():
    test_jd = """
    We are looking for a Rockstar Developer.
    Pay is $10/hr.
    There is a 3-month unpaid probation period to see if you fit our culture.
    The job is remote, but you must live within 10 miles of our office in San Francisco for weekly meetings.
    Requirements: 10 years of experience with React (which was released in 2013).
    As part of the interview, you will be required to complete a 40-hour take-home project for one of our clients.
    """

    print("Scanning JD for red flags...")
    report = await scan_jd(test_jd)
    if report:
        print(f"Flags Found: {report.flags_count}")
        print(f"Risk Score: {report.overall_risk_score}")
        print(f"Report: {report.model_dump_json(indent=2)}")
    else:
        print("Failed to get report.")

if __name__ == "__main__":
    asyncio.run(main())
