
"use strict";

class GitHubProjects extends HTMLElement {
    static get observedAttributes() {
        return ["compact"];
    }

    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this.loading = false;

        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    color: var(--github-text, inherit);
                }

                .repo-card {
                    border: 1px solid var(--github-border, #cbd5e1);
                    border-radius: 8px;
                    padding: 16px;
                    margin-bottom: 12px;
                    background: var(--github-background, transparent);
                    overflow-wrap: anywhere;
                }

                .repo-card h3 {
                    margin: 0 0 8px;
                }

                .repo-card p {
                    margin: 8px 0;
                }

                a {
                    color: var(--github-link, inherit);
                    text-decoration: underline;
                }

                button {
                    padding: 10px 16px;
                    border: 1px solid currentColor;
                    border-radius: 6px;
                    background: transparent;
                    color: inherit;
                    font: inherit;
                    cursor: pointer;
                }

                a:focus-visible,
                button:focus-visible {
                    outline: 3px solid #60a5fa;
                    outline-offset: 4px;
                }

                .compact .repo-description {
                    display: none;
                }

                .compact .repo-card {
                    padding: 10px;
                }

                #status {
                    margin: 12px 0;
                }
            </style>

            <button id="refresh" type="button">
                Refresh Projects
            </button>

            <p id="status" role="status"
               aria-live="polite"></p>

            <div id="repository-list"></div>
        `;

        this.list = this.shadowRoot.querySelector(
            "#repository-list"
        );

        this.status = this.shadowRoot.querySelector(
            "#status"
        );

        this.refreshButton = this.shadowRoot.querySelector(
            "#refresh"
        );

        this.refreshButton.addEventListener("click", () => {
            this.loadProjects();
        });
    }

    connectedCallback() {
        this.updateCompactMode();
        this.loadProjects();
    }

    attributeChangedCallback() {
        this.updateCompactMode();
    }

    updateCompactMode() {
        this.list.classList.toggle(
            "compact",
            this.hasAttribute("compact")
        );
    }

    async loadProjects() {
        if (this.loading) return;

        this.loading = true;

        this.status.textContent =
            "Loading GitHub projects...";

        this.refreshButton.textContent = "Loading...";
        this.refreshButton.setAttribute(
            "aria-disabled", "true"
        );

        this.list.replaceChildren();

        const username = "TangjianShi0426";

        const url =
            `https://api.github.com/users/${username}/repos` +
            "?sort=updated&direction=desc&per_page=6";

        try {
            const response = await fetch(url, {
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error(
                    `HTTP error: ${response.status}`
                );
            }

            const repositories = await response.json();

            if (!Array.isArray(repositories)) {
                throw new Error("Invalid API response");
            }

            this.renderProjects(repositories, username);

            this.refreshButton.textContent =
                "Refresh Projects";

        } catch (error) {
            console.error("GitHub request failed:", error);

            this.status.textContent =
                "Unable to load GitHub projects. " +
                "Please check your connection and try again.";

            this.refreshButton.textContent = "Retry";

        } finally {
            this.loading = false;

            this.refreshButton.setAttribute(
                "aria-disabled", "false"
            );
        }
    }

    renderProjects(repositories, username) {
        this.list.replaceChildren();

        let count = 0;

        for (const repo of repositories) {
            if (!repo ||
                typeof repo.name !== "string" ||
                !/^[a-zA-Z0-9_.-]+$/.test(repo.name) ||
                repo.name === "." ||
                repo.name === "..") {
                continue;
            }

            const card = document.createElement("article");
            card.className = "repo-card";

            const heading = document.createElement("h3");

            const link = document.createElement("a");
            link.textContent = repo.name;
            link.href =
                `https://github.com/${username}/` +
                encodeURIComponent(repo.name);

            heading.appendChild(link);

            const description = document.createElement("p");
            description.className = "repo-description";
            description.textContent =
                repo.description || "No description available.";

            const language = document.createElement("p");
            language.textContent =
                `Language: ${repo.language || "Not specified"}`;

            const stars = document.createElement("p");
            stars.textContent =
                `GitHub Stars: ${repo.stargazers_count || 0}`;

            const updated = document.createElement("p");

            const date = new Date(repo.updated_at);

            updated.textContent =
                "Last updated: " +
                (Number.isNaN(date.getTime())
                    ? "Unknown"
                    : date.toLocaleDateString());

            card.append(
                heading,
                description,
                language,
                stars,
                updated
            );

            this.list.appendChild(card);
            count++;
        }

        this.status.textContent = count > 0
            ? `Successfully loaded ${count} public repositories.`
            : "No public repositories found.";
    }
}

customElements.define("github-projects", GitHubProjects);


// External control and saved visitor preference

document.addEventListener("DOMContentLoaded", () => {
    const widget = document.querySelector("#github-widget");
    const button = document.querySelector("#github-compact");

    if (!widget || !button) return;

    const storageKey = "hw6-github-compact";

    let compactMode = false;

    try {
        compactMode =
            localStorage.getItem(storageKey) === "true";
    } catch (error) {
        console.warn("LocalStorage unavailable:", error);
    }

    function updateCompactMode() {
        widget.toggleAttribute("compact", compactMode);

        button.textContent = compactMode
            ? "Disable Compact Mode"
            : "Enable Compact Mode";

        button.setAttribute(
            "aria-pressed",
            String(compactMode)
        );
    }

    updateCompactMode();

    button.hidden = false;

    button.addEventListener("click", () => {
        compactMode = !compactMode;

        updateCompactMode();

        try {
            localStorage.setItem(
                storageKey,
                String(compactMode)
            );
        } catch (error) {
            console.warn("Could not save preference:", error);
        }
    });
});
