
# CSE 134B Homework 6 - Portfolio Capstone

## Author

Tangjian Shi

## Project Overview

This project is the final version of my personal Computer Science portfolio for CSE 134B at UC San Diego.

I migrated my previous portfolio to Eleventy, created shared layouts, generated project pages from structured JSON data, and integrated a Web Component that retrieves public repository information from GitHub.

The website supports responsive layouts, light and dark themes, saved user preferences, and progressive enhancement.

## Links

- Repository: https://github.com/TangjianShi0426/cse134b-hw6
- Deployed Website: https://fastidious-daifuku-62c566.netlify.app
- Collection Index: https://fastidious-daifuku-62c566.netlify.app/projects.html
- Web Component: https://fastidious-daifuku-62c566.netlify.app/projects.html#github-widget

## Build and Preview Instructions

- Node version: 26.13.1
- Node.js version: v26.13.1
- Eleventy: v3.1.8

Install dependencies:

    npm ci

Build the website:

    npm run build

Start the local development server:

    npm start

On Windows PowerShell, npm.cmd can be used instead of npm if script execution is restricted.

Open http://localhost:8080/ in a browser.

The generated website is located in the `_site` directory.

## Project Structure

- `src/_includes/layout.njk`: Shared page layout and navigation.
- `src/_includes/footer.njk`: Shared footer.
- `src/_data/projects.json`: Structured project content.
- `src/index.njk`: Homepage.
- `src/about.njk`: About page.
- `src/projects.njk`: Generated project index.
- `src/project-detail.njk`: Shared project detail template.
- `src/contact.njk`: Contact page.
- `src/form-no-js.njk`: HTML form demonstration.
- `src/form-with-js.njk`: JavaScript form demonstration.
- `github-projects.js`: GitHub Web Component.
- `theme.js`: Theme switching and saved preferences.
- `form.js`: Form validation.
- `style.css`: Shared styles and responsive layouts.
- `eleventy.config.cjs`: Eleventy configuration.

## Rebuild Checks

### Part 1 - Shared Layout

The main pages use `src/_includes/layout.njk` and `src/_includes/footer.njk`.

To verify the shared layout, change the footer text in `footer.njk` and run `npm run build`.

The change should appear on the homepage, About page, Projects page, Contact page, and all generated project detail pages.

The original footer text can then be restored.

### Part 2 - Structured Content

The project collection uses `src/_data/projects.json` as its single source of content.

I initially created two entries:

- Web Development Portfolio
- Computer Graphics Project

After building and checking both detail pages, I added a third entry called Cloth and Rope Simulation to the JSON file.

I rebuilt the website without changing either project template. The third project appeared on `projects.html`, and Eleventy automatically generated `projects/cloth-simulation.html`.

Each project has its own URL and a link back to the project index.

## Portfolio Walkthrough

### Question 1 - Visitor Task and Design Decisions

My portfolio is designed for recruiters, other students, and people interested in my computer science projects.

One common visitor task is finding a project and learning about its implementation. Starting from the homepage, a visitor can select Projects from the navigation bar and choose a project to view its details.

I placed the GitHub Web Component on the Projects page because visitors who are interested in my work may also want to explore my public repositories and view the source code.

The component displays repository names, descriptions, programming languages, stars, and last updated dates. Visitors can also switch to compact mode to browse the repositories more quickly.

The shared layout is defined in `src/_includes/layout.njk`, and the footer is defined in `src/_includes/footer.njk`.

The project content comes from `src/_data/projects.json`. The project index and individual detail pages are generated using `src/projects.njk` and `src/project-detail.njk`.

Eleventy generates the HTML pages at build time. The browser handles theme switching, compact mode, and GitHub API requests at runtime through JavaScript.

The static project information does not require an API connection, while the live repository information depends on the GitHub API.

### Question 2 - Testing and Failure Recovery

I tested the GitHub Web Component using Chrome Developer Tools during local development.

During normal operation, the component successfully loaded six public GitHub repositories. It displayed repository names, descriptions, languages, stars, and updated dates.

I also tested both light and dark themes and confirmed that compact mode hides repository descriptions while keeping the important repository information visible.

To test a network failure, I opened the Network panel in Chrome Developer Tools and changed the network setting to Offline after the page had loaded.

I clicked Refresh Projects. The API request failed, and the component displayed an error message explaining that the repositories could not be loaded. The refresh button changed to Retry.

After restoring the network connection, I clicked Retry. The new request returned HTTP 200, and the six repositories were displayed again without reloading the entire page.

The `loadProjects()` method in `github-projects.js` handles this behavior using `try`, `catch`, and `finally`. It also checks `response.ok` before processing the response.

I disabled JavaScript and reloaded the Projects page. The static project content and navigation were still displayed. The live GitHub section showed a fallback message and a direct link to my GitHub repositories.

The fallback content is defined using a `noscript` element in `src/projects.njk`.

I also checked the component at a mobile viewport width of 400 pixels. The content remained readable during successful requests and network failures.

### Question 3 - Technical Explanation

Option A: Static Rendering

The Cloth and Rope Simulation detail page is generated during the Eleventy build process.

Its content comes from `src/_data/projects.json`, while the page structure comes from `src/project-detail.njk`.

The pagination configuration creates one HTML page for each project entry. The project's slug determines the generated URL.

For example, the cloth-simulation entry generates:

`projects/cloth-simulation.html`

Before JavaScript runs, visitors can already read the project overview, technologies, implementation, and learning outcomes.

The page also contains ordinary HTML links that allow visitors to navigate back to the project index.

This makes the main portfolio content available without depending on client-side rendering or an external API.

### Question 4 - Respond to a Changed Requirement

Option A: The API Is Frequently Unavailable

If the GitHub API became frequently unavailable, I would keep the last successfully loaded repository information instead of clearing the repository list immediately.

I would also display a message explaining that the information may be outdated, along with the time of the last successful request.

The main changes would be made in `github-projects.js`, especially in `loadProjects()`.

Currently, the repository list is cleared at the beginning of a new request. I would move that behavior so the list is replaced only after a successful response.

I would store the last successful response and its timestamp. If a later request failed, the component could continue displaying the previous information while showing a Retry button and a clear warning.

If there had never been a successful request, the component would display the existing error message and GitHub profile link.

The benefit is that visitors can still browse repository information during temporary API failures.

The tradeoff is that previously loaded information may no longer be current. A timestamp and warning would help visitors understand that limitation.

To verify this change, I would load the repositories normally, switch the browser to Offline mode, and request updated information. I would check that the previous repositories remain visible with an outdated-data warning.

Finally, I would restore the connection and confirm that Retry replaces the old information with fresh data.

### Question 5 - Evaluate an AI Code Review

I asked an AI assistant to review the `loadProjects()` method in `github-projects.js` for maintainability.

The AI identified the `try/catch/finally` structure as a strength because it separates successful requests, error handling, and cleanup.

It also recognized that repository rendering is already handled by the separate `renderProjects()` method.

The AI recommended moving the API request and response validation into another method, such as `fetchRepositories(username)`.

I checked the recommendation against my code. The `loadProjects()` method currently creates the API URL, sends the request, validates the response, and updates the user interface. This supports the AI's recommendation.

I agree that separating the request logic could make future changes easier. For example, another developer could modify the API endpoint without changing the loading messages or Retry behavior.

However, I would defer this improvement for now because the component is relatively small and the existing implementation is working. Adding another method would introduce another layer of complexity.

Before adopting the suggestion, I would test successful requests, failed requests, Retry behavior, and repeated clicks during loading.

I would also confirm that compact mode and theme switching continue to work.

#### AI Code Review Screenshot

![AI Code Review](screenshots/ai-code-review.png)

## Technologies Used

- HTML5
- CSS
- JavaScript
- Web Components
- Shadow DOM
- Eleventy
- Nunjucks
- JSON
- GitHub REST API
- LocalStorage
- Git and GitHub

## Conclusion

This assignment helped me understand how static site generation, structured content, and client-side JavaScript can work together.

I learned how to organize a website using reusable templates, reduce duplicated code, handle API failures, and keep important content accessible even when JavaScript is unavailable.

## Deployed Rebuild Check Links

### Part 1 - Shared Layout

- [Home](https://fastidious-daifuku-62c566.netlify.app/)
- [About](https://fastidious-daifuku-62c566.netlify.app/about.html)
- [Projects](https://fastidious-daifuku-62c566.netlify.app/projects.html)
- [Contact](https://fastidious-daifuku-62c566.netlify.app/contact.html)

### Part 2 - Generated Collection

- [Collection Index](https://fastidious-daifuku-62c566.netlify.app/projects.html)
- [New Project Detail](https://fastidious-daifuku-62c566.netlify.app/projects/cloth-simulation.html)