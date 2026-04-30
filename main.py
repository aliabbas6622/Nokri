"""
Nokri Backend Runner
Runs all backend services: cv-maker, job-scraper, and review-scraper.
"""
import subprocess
import sys
import os

def get_venv_python(service_path):
    """Get the Python executable from a service's virtual environment."""
    venv_path = os.path.join(service_path, ".venv")
    if os.name == "nt":
        python_exec = os.path.join(venv_path, "Scripts", "python.exe")
    else:
        python_exec = os.path.join(venv_path, "bin", "python")
    return python_exec if os.path.exists(python_exec) else None

def main():
    services = [
        ("cv-maker", "services/cv-maker/main.py"),
        ("job-scraper", "services/job-scraper/main.py"),
        ("review-scraper", "services/review-scraper/main.py"),
    ]

    processes = []

    for name, script in services:
        service_path = script.replace("main.py", "")
        python_exec = get_venv_python(service_path)
        if not python_exec:
            print(f"[SKIP] {name}: no venv found, skipping...")
            continue
        print(f"Starting {name}...")
        p = subprocess.Popen(
            [python_exec, script],
            cwd=os.getcwd(),
        )
        processes.append((name, p))

    if not processes:
        print("No services started. Exiting.")
        sys.exit(1)

    print("\nAll services started.")
    print("Press Ctrl+C to stop all services.\n")

    try:
        for name, p in processes:
            p.wait()
    except KeyboardInterrupt:
        print("\nStopping all services...")
        for name, p in processes:
            p.terminate()
        for name, p in processes:
            p.wait()
        print("All services stopped.")

if __name__ == "__main__":
    main()
