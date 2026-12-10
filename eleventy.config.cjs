module.exports = function(eleventyConfig) {

    // Copy static assets into the generated website
    eleventyConfig.addPassthroughCopy("style.css");
    eleventyConfig.addPassthroughCopy("theme.js");
    eleventyConfig.addPassthroughCopy("form.js");
    eleventyConfig.addPassthroughCopy("github-projects.js");
    eleventyConfig.addPassthroughCopy(".nojekyll");

    return {
        dir: {
            input: "src",
            includes: "_includes",
            data: "_data",
            output: "_site"
        },
        templateFormats: ["njk", "html", "md"]
    };
};
