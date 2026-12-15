/* Who the site is about: the sidebar identity, the About text, social links and stack.
   The role under the alias comes from the current job in src/content/experience. */

interface Site {
  alias: string;
  avatarAlt: string;
  links: { id: 'github' | 'linkedin'; label: string; handle: string; url: string }[];
  /** The About section's paragraphs. */
  intro: string[];
  motto: string;
  /** Interests left out of the About table. They stay valid topics for posts. */
  hiddenInterests: string[];
  /** The Stack section. A tool without a link is shown as plain text. */
  stack: { label: string; items: { name: string; url?: string }[] }[];
}

export const site: Site = {
  alias: 'MemDbg',
  avatarAlt: 'Black-and-white portrait of MemDbg wearing glasses, in front of a rope net',
  links: [
    { id: 'github', label: 'GitHub', handle: 'MemDbg', url: 'https://github.com/memdbg' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'in/jm111', url: 'https://www.linkedin.com/in/jm111/' },
  ],
  intro: [
    "I'm a software developer who enjoys building things, taking them apart, and figuring out how they work. I spend my time exploring different corners of technology, from web development to systems programming and reverse engineering.",
    'Mostly driven by curiosity and powered by cold black tea. 🍵',
  ],
  motto: 'Either coding or slacking',
  hiddenInterests: ['reversing'],
  stack: [
    {
      label: 'Languages',
      items: [
        { name: 'C' },
        { name: 'C++', url: 'https://isocpp.org/' },
        { name: 'C#', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/' },
        { name: 'Rust', url: 'https://www.rust-lang.org/' },
        { name: 'Python', url: 'https://www.python.org/' },
        { name: 'JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
        { name: 'PHP', url: 'https://www.php.net/' },
      ],
    },
    {
      label: '.NET',
      items: [
        { name: '.NET', url: 'https://dotnet.microsoft.com/' },
        { name: 'ASP.NET', url: 'https://dotnet.microsoft.com/en-us/apps/aspnet' },
        { name: '.NET MAUI', url: 'https://dotnet.microsoft.com/en-us/apps/maui' },
        { name: 'Blazor Hybrid' },
        { name: 'Entity Framework Core' },
        { name: 'Xamarin' },
      ],
    },
    {
      label: 'Web',
      items: [
        { name: 'Astro', url: 'https://astro.build/' },
        { name: 'Laravel', url: 'https://laravel.com/' },
        { name: 'Node.js', url: 'https://nodejs.org/' },
        { name: 'Tailwind CSS', url: 'https://tailwindcss.com/' },
        { name: 'Bootstrap', url: 'https://getbootstrap.com/' },
        { name: 'Apache', url: 'https://httpd.apache.org/' },
      ],
    },
    {
      label: 'Vision & data',
      items: [
        { name: 'OpenCV', url: 'https://opencv.org/' },
        { name: 'YOLO' },
        { name: 'Pandas', url: 'https://pandas.pydata.org/' },
        { name: 'Flask', url: 'https://flask.palletsprojects.com/' },
      ],
    },
    {
      label: 'Databases',
      items: [
        { name: 'SQL Server', url: 'https://www.microsoft.com/en/sql-server' },
        { name: 'MySQL', url: 'https://www.mysql.com/' },
        { name: 'SQLite', url: 'https://sqlite.org/' },
      ],
    },
    {
      label: 'Platforms & tools',
      items: [
        { name: 'Ansible' },
        { name: 'Podman' },
        { name: 'Azure DevOps' },
        { name: 'SDL', url: 'https://www.libsdl.org/' },
        { name: 'Git', url: 'https://git-scm.com/' },
        { name: 'Linux', url: 'https://kernel.org/' },
        { name: 'Windows', url: 'https://www.microsoft.com/windows' },
        { name: 'Android', url: 'https://www.android.com/' },
      ],
    },
  ],
};
