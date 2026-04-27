-- Database schema for Nokri project

-- Table: user_profiles
CREATE TABLE user_profiles (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    location VARCHAR(255),
    linkedin VARCHAR(255),
    github VARCHAR(255),
    website VARCHAR(255),
    summary TEXT,
    skills TEXT[],
    work_experience JSONB,
    education JSONB,
    projects JSONB,
    certifications TEXT[],
    languages TEXT[]
);

-- Table: job_listings
CREATE TABLE job_listings (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    salary_min NUMERIC,
    salary_max NUMERIC,
    salary_currency VARCHAR(10),
    job_type VARCHAR(50),
    jd_text TEXT NOT NULL,
    apply_url TEXT,
    date_posted DATE,
    source VARCHAR(255),
    source_score NUMERIC
);

-- Table: cvs
CREATE TABLE cvs (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES user_profiles(id) ON DELETE CASCADE,
    job_id INT REFERENCES job_listings(id) ON DELETE CASCADE,
    cv_json JSONB NOT NULL,
    pdf_base64 TEXT NOT NULL,
    template_used VARCHAR(50) NOT NULL,
    token_usage JSONB
);

-- Table: application_tracking
CREATE TABLE application_tracking (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES user_profiles(id) ON DELETE CASCADE,
    job_id INT REFERENCES job_listings(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL,
    stage VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);