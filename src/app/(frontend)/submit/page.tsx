"use client";

import { useRef, useState } from "react";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Chip from "@/components/ui/Chip";
import Icon from "@/components/ui/Icon";
import Stepper from "@/components/ui/Stepper";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { cx } from "@/components/ui/cx";

const GUIDELINES: [string, string][] = [
  ["Add an Open-Source License", "Include an OSI-approved licence such as Apache 2.0, MIT, GPLv3, AGPLv3, MPL 2.0, or BSD."],
  ["Publish the Complete Source Code", "The repository should contain working code, not only screenshots, presentations, or a README. Remove all passwords, keys, personal data, and confidential information."],
  ["Provide Clear Documentation", "Your README should explain the problem, solution, technology, setup process, usage, limitations, future plans, and contributor details."],
  ["Give Proper Attribution", "Existing ideas may be copied, adapted, or extended, but original projects, authors, datasets, models, APIs, libraries, and templates must be credited."],
  ["Make the Project Reproducible", "Include dependency files, environment examples, database instructions, dataset or model links, and clear steps to run or deploy the project."],
  ["Be Transparent", "Clearly mention what works, what is incomplete, which features are simulated, and whether AI-generated code or starter templates were used."],
  ["Respect Privacy and Intellectual Property", "Do not publish private data, copyrighted material, proprietary code, or confidential information without permission."],
  ["Support Community Contributions", "Enable issues, pull requests, bug reports, contribution guidelines, and clear maintainer contact details."],
];

const TECH_OPTIONS = ["React", "Python", "Node.js", "Rust", "Flutter", "Go"];

const COLLAB_OPTIONS: [string, string][] = [
  ["yes", "Actively looking for contributors"],
  ["no", "Sharing for visibility only"],
  ["mentors", "Looking for architectural guidance"],
];

const STEP_NAMES = ["Core Details", "Tech Stack", "Finalize"];

export default function SubmitProject() {
  const [showGuidelines, setShowGuidelines] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Form states
  const [projectName, setProjectName] = useState("");
  const [repoLink, setRepoLink] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [otherTech, setOtherTech] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [collaboration, setCollaboration] = useState("yes");
  const [githubUsername, setGithubUsername] = useState("");
  const [bio, setBio] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const inFlight = useRef(false);

  const totalSteps = 3;

  const handleTechChange = (techName: string) => {
    if (selectedTech.includes(techName)) {
      setSelectedTech(selectedTech.filter((t) => t !== techName));
    } else {
      setSelectedTech([...selectedTech, techName]);
    }
  };

  const handleNext = () => {
    const stepErrors: Record<string, string> = {};
    if (currentStep === 1) {
      if (!projectName.trim() || projectName.trim().length < 3) {
        stepErrors.projectName = "Project name must be at least 3 characters.";
      }
      const githubUrlRegex = /^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+\/?$/;
      if (!repoLink.trim()) {
        stepErrors.repoLink = "Repository URL is required.";
      } else if (!githubUrlRegex.test(repoLink.trim())) {
        stepErrors.repoLink = "Please enter a valid GitHub repository URL (e.g., https://github.com/owner/repo).";
      }
      if (!description.trim() || description.trim().length < 15) {
        stepErrors.description = "Please provide a detailed description (at least 15 characters).";
      }
    }
    
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    setErrors({});
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    setErrors({});
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStepClick = (stepNum: number) => {
    if (stepNum > currentStep) {
      const stepErrors: Record<string, string> = {};
      if (currentStep === 1) {
        if (!projectName.trim() || projectName.trim().length < 3) {
          stepErrors.projectName = "Project name must be at least 3 characters.";
        }
        const githubUrlRegex = /^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+\/?$/;
        if (!repoLink.trim()) {
          stepErrors.repoLink = "Repository URL is required.";
        } else if (!githubUrlRegex.test(repoLink.trim())) {
          stepErrors.repoLink = "Please enter a valid GitHub repository URL (e.g., https://github.com/owner/repo).";
        }
        if (!description.trim() || description.trim().length < 15) {
          stepErrors.description = "Please provide a detailed description (at least 15 characters).";
        }
      }
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        return;
      }
    }

    setErrors({});
    if (stepNum <= currentStep + 1) {
      setCurrentStep(stepNum);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && currentStep < totalSteps) {
      e.preventDefault()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalErrors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      finalErrors.fullName = "Please enter a valid lead developer name (at least 2 characters).";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      finalErrors.email = "Please enter a valid email address.";
    }
    const usernameRegex = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
    if (!githubUsername.trim()) {
      finalErrors.githubUsername = "GitHub username is required.";
    } else if (!usernameRegex.test(githubUsername.trim())) {
      finalErrors.githubUsername = "Please enter a valid GitHub username (alphanumeric and single hyphens only).";
    }
    if (!bio.trim() || bio.trim().length < 10) {
      finalErrors.bio = "Please write a short biography (at least 10 characters).";
    }
    if (!terms) {
      finalErrors.terms = "You must agree to the community standards to proceed.";
    }

    if (Object.keys(finalErrors).length > 0) {
      setErrors(finalErrors);
      return;
    }

    if (inFlight.current) return;
    inFlight.current = true;
    setErrors({});
    setSubmitError("");
    setIsSubmitting(true);
    
    try {
      const allTech = [...selectedTech]
      if (otherTech.trim()) {
        otherTech.split(',').map(t => t.trim()).filter(Boolean).forEach(t => {
          if (!allTech.includes(t)) allTech.push(t)
        })
      }
      const effectiveDescription = description || `Developer: ${fullName} (${email}). Stack: ${allTech.join(", ")}`;

      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectName,
          repoUrl: repoLink,
          description: effectiveDescription,
          status: "pending",
          fullName,
          email,
          githubUsername,
          bio,
          techStack: allTech.map((t) => ({ tech: t })),
        }),
      });

      if (!response.ok) {
        throw new Error("Submission failed");
      }

      setIsSubmitted(true);
    } catch (error) {
      console.error("Submission error:", error);
      setSubmitError("Something went wrong while submitting your project. Please try again.");
    } finally {
      inFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar active="submit" />
      <main id="main" className="flex-grow">
        <PageHeader
          kicker="03 — Directory"
          title="Submit Your Project"
          subtitle="Launch your project onto our open registry, connect with collaborators, and audit your code with community reviewers."
          align="center"
        />

        <div className="mx-auto max-w-[1200px] px-6 py-12 md:py-16">
          {showGuidelines ? (
            <section aria-labelledby="guidelines-title">
              <h2 id="guidelines-title" className="font-display text-[28px] leading-tight font-bold tracking-[-0.03em] text-fg md:text-[36px]">
                Guidelines for Getting Featured on JKOSI
              </h2>
              <p className="mt-3 text-muted">To get your project featured on JKOSI:</p>
              <ol className="mt-8 grid gap-px overflow-hidden rounded-[18px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
                {GUIDELINES.map(([title, body], i) => (
                  <li key={title} className="bg-card p-6">
                    <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-3 font-display text-[17px] leading-snug font-semibold tracking-[-0.02em] text-fg">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
                  </li>
                ))}
              </ol>
              <Card className="mt-6 border-[#4a2a17] bg-[linear-gradient(180deg,rgba(255,106,43,.07),var(--color-card))] p-6 md:p-8">
                <h3 className="font-mono text-xs text-accent">Please Note:</h3>
                <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#d4d4d4]">
                  <p>Being listed on JKOSI does not mean that JKOSI endorses every claim made by a project. It means that the project has been documented as part of the growing open-source ecosystem.</p>
                  <p>JKOSI reserves the right to request clarification, suggest improvements, change the listing category, temporarily withhold a project, or remove a listing in cases involving plagiarism, false claims, licence violations, privacy risks, harmful content, or misuse of intellectual property.</p>
                  <p>Our objective is not only to list projects, but to build a trusted community asset that documents problems, solutions, experiments, implementations, and learnings.</p>
                </div>
              </Card>
              <div className="mt-8 flex justify-center">
                <Button variant="orange" onClick={() => { setShowGuidelines(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  I Understand, Continue <Icon name="arrow-right" />
                </Button>
              </div>
            </section>
          ) : !isSubmitted ? (
            <>
              <Stepper
                steps={STEP_NAMES}
                current={currentStep}
                onStepClick={handleStepClick}
                isEnabled={(i) => i <= currentStep + 1}
              />
              <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} noValidate>
                  <Card className="p-6 md:p-9">
                    {currentStep === 1 && (
                      <>
                        <h2 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-fg">Project Details</h2>
                        <p className="mt-2 text-[15px] leading-relaxed text-muted">
                          Provide the core details of your repository. Ensure your project has a distinct name and an active repository link so community reviewers can audit your code.
                        </p>
                        <div className="mt-7">
                          <TextField id="projectName" label="Project Name" placeholder="e.g. Pashmina Ledger" value={projectName} onChange={(e) => setProjectName(e.target.value)} error={errors.projectName} />
                          <TextField id="repoLink" label="Repository Link" type="url" placeholder="https://github.com/user/project" value={repoLink} onChange={(e) => setRepoLink(e.target.value)} error={errors.repoLink} />
                          <TextAreaField id="description" label="Project Description" placeholder="Describe what your project does, the problem it solves, and the stack utilized..." value={description} onChange={(e) => setDescription(e.target.value)} error={errors.description} />
                        </div>
                      </>
                    )}

                    {currentStep === 2 && (
                      <>
                        <h2 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-fg">Technology Stack</h2>
                        <p className="mt-2 text-[15px] leading-relaxed text-muted">
                          Specify the primary tools, languages, and frameworks powering your code. Selecting accurate tags helps developers search and find your project easily in our directory.
                        </p>
                        <fieldset className="mt-7">
                          <legend className="text-[13px] font-medium text-[#d4d4d4]">Primary Technologies</legend>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {TECH_OPTIONS.map((tech) => (
                              <Chip key={tech} active={selectedTech.includes(tech)} onClick={() => handleTechChange(tech)}>
                                {tech}
                              </Chip>
                            ))}
                          </div>
                        </fieldset>
                        <div className="mt-5">
                          <TextField id="otherTech" label="Other Tools / Stacks" placeholder="e.g. Solidity, GraphQL, Docker, PyTorch" value={otherTech} onChange={(e) => setOtherTech(e.target.value)} />
                        </div>
                      </>
                    )}

                    {currentStep === 3 && (
                      <>
                        <h2 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-fg">Launch Project</h2>
                        <p className="mt-2 text-[15px] leading-relaxed text-muted">
                          Enter your contact details so collaborators can connect with you. Review and confirm the community standards checkbox to complete your launch.
                        </p>
                        <div className="mt-7">
                          <div className="grid gap-x-4 sm:grid-cols-2 [&>div]:mt-5 sm:[&>div]:mt-0 [&>div:first-child]:mt-0">
                            <TextField id="fullName" label="Lead Developer Name" placeholder="Your full name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName} />
                            <TextField id="email" label="Contact Email" type="email" placeholder="your@email.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
                          </div>
                          <TextField id="githubUsername" label="GitHub Username" placeholder="e.g. Suhar121" value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)} error={errors.githubUsername} />
                          <TextAreaField id="bio" label="Maintainer Biography / About You" placeholder="Brief description of who you are, your role, or what you work on..." value={bio} onChange={(e) => setBio(e.target.value)} error={errors.bio} />
                          <fieldset className="mt-5">
                            <legend className="text-[13px] font-medium text-[#d4d4d4]">Collaboration Status</legend>
                            <div className="mt-3 grid gap-2 sm:grid-cols-3">
                              {COLLAB_OPTIONS.map(([value, label]) => (
                                <label
                                  key={value}
                                  className={cx(
                                    "flex cursor-pointer items-start gap-2.5 rounded-[10px] border p-3 text-[13px] transition-colors",
                                    collaboration === value ? "border-accent bg-accent-deep/40 text-fg" : "border-line-strong text-muted hover:border-[#444]",
                                  )}
                                >
                                  <input type="radio" name="collaboration" value={value} checked={collaboration === value} onChange={() => setCollaboration(value)} className="mt-0.5 accent-[#ff6a2b]" />
                                  {label}
                                </label>
                              ))}
                            </div>
                          </fieldset>
                          <div className="mt-6">
                            <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#d4d4d4]">
                              <input
                                type="checkbox"
                                checked={terms}
                                onChange={(e) => setTerms(e.target.checked)}
                                aria-invalid={!!errors.terms}
                                aria-describedby={errors.terms ? "terms-error" : undefined}
                                className="mt-1 size-4 shrink-0 accent-[#ff6a2b]"
                              />
                              I verify this is an open-source project and I adhere to the JKOSI community standards of transparency, review, and collaboration.
                            </label>
                            {errors.terms && <p id="terms-error" className="mt-1.5 text-[13px] text-bad">{errors.terms}</p>}
                          </div>
                        </div>
                      </>
                    )}

                    {submitError && (
                      <p role="alert" className="mt-6 rounded-[10px] border border-bad-border/60 bg-[#1a0b0c] px-4 py-3 text-sm text-bad">
                        {submitError}
                      </p>
                    )}

                    <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
                      {currentStep > 1 ? (
                        <Button variant="ghost" onClick={handlePrev}>
                          <Icon name="arrow-left" /> Back
                        </Button>
                      ) : (
                        <span />
                      )}
                      {currentStep < totalSteps ? (
                        <Button onClick={handleNext}>
                          Continue <Icon name="arrow-right" />
                        </Button>
                      ) : (
                        <Button type="submit" variant="orange" disabled={isSubmitting}>
                          {isSubmitting ? "Submitting..." : "Launch Project"}
                        </Button>
                      )}
                    </div>
                  </Card>
                </form>

                <aside className="flex flex-col gap-4">
                  <Card className="p-6">
                    <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl border border-line-strong bg-[#141414] text-accent">
                      <Icon name="build" />
                    </span>
                    <p className="mt-4 text-sm leading-relaxed text-muted">
                      Providing a detailed README with setup commands helps other developers understand and contribute to your project 3x faster.
                    </p>
                  </Card>
                  <Card className="divide-y divide-line">
                    {([["check", "Vetted Directory"], ["layers", "Cloud Credits"], ["hub", "Peer Review"]] as const).map(([icon, label]) => (
                      <div key={label} className="flex items-center gap-3 px-6 py-4">
                        <Icon name={icon} className="text-lg text-accent" />
                        <span className="font-mono text-xs text-fg">{label}</span>
                      </div>
                    ))}
                  </Card>
                </aside>
              </div>
            </>
          ) : (
            <Card className="mx-auto max-w-[620px] px-6 py-14 text-center md:px-12">
              <span aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-2xl border border-[#1f3a2a] bg-[#0b1710] text-2xl text-ok">
                <Icon name="check" />
              </span>
              <h2 role="status" className="mt-6 font-display text-[30px] font-bold tracking-[-0.03em] text-fg">Submission Successful!</h2>
              <p className="mt-3 leading-relaxed text-muted">
                Thank you for contributing to the ecosystem. Your project is being reviewed and will be live in the registry shortly.
              </p>
              <div className="mt-8">
                <Button href="/">Return to Home</Button>
              </div>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
