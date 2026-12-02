# CS208 Full Stack Final Project

- Name: Dawson Toone
- GitHub: [https://github.com/DawsonToone](https://github.com/DawsonToone)
- Term: Autumn 2026

## Project Description

This is my take at the assignment given to me by Downtown Donuts: a website
with a Landing (or Homepage), About, Menu, and Comment page. The Comments are
backed up with Full Stack development on the front and back end, meaning they
will be saved. Following the instructions below to get it working. Most the
instructions only need to be done once per Codespace.

## Setup Instructions

### Install the Database

To set up the database, run the `install_db.sh` script in the setup_scripts
directory. This script will install MariaDB and start the server running. You
only need to run this script once per Codespace.

```bash
./setup_scripts/install_db.sh
```

Use the following for questions that the script may ask:

- Switch to unix_socket authentication [Y/n] n
- Change the root password? [Y/n] Y
  - Set the password to 12345
- Remove anonymous users? [Y/n] Y
- Disallow root login remotely? [Y/n] Y
- Remove test database and access to it? [Y/n] Y
- Reload privilege tables now? [Y/n] Y

### Create the Database Tables

Create the initial tables by running the following commands:

```bash
sudo mysql -u root -p < ./setup_scripts/create_demo_table.sql
```

```bash
mariadb -u root -p12345 < ./setup_scripts/create_demo_table.sql
```

### Install Dependencies

Install the required dependencies using npm:

```bash
npm install
```

### Run the Application

Start the application using the following command:

```bash
npm start
```

### Access the Application

On Codespaces, you can access the application by forwarding port 3000. Open the
forwarded port in your browser to view the application.

## Design Decisions

The first design decision I chose to implement was the addition of social media
links, where the client would be able to attatch their socials. They stated in their email
that they wanted to 'improve [their] online presence to help increase foot traffic', and a
great way to do that in the modern day is through social media.

The second decision I made was to add small accents of gold on the sides of the
screen, as well as tinting the comment boxes with yellow. In their design document, they
listed the exact type of gold I used for decorative elements, and they also wished for a
'cozy, minimal, modern feel,' so I figured a small accent would go a long way.

The final aspect added to the website was on the menu page, with the PDF. For the sake of
user friendliness, I choose to embed the PDF, for it's easily the simpliest way to show
off a menu. Just in case their device didn't support this feature, though, I included the
ability to download the menu as well, for accessibility.

## Edge Cases

As for the edge cases, they were fairly simple. I ensured users wouldn't be able to leave
blank comments or comments with too many characters with if statements in the index.pug
and index.js files. If a user tried to input these, they would be met with
'Please make sure to include a name and comment' or 'Name/Comment must be (limit)
characters are fewer.'

Additionally, if the server or API are unreachable, the server won't break, instead displaying
various messages depending on the error, like 'Unable to load comments right now. Please try
again later.'

## Challenges and Learnings

I went through quite a lot of challenges during my time making this assignment, one of which
being the process of rendering/getting the date. I had no idea where to begin with this one,
and my measly attempts included trying to fetch the date in the .pug file or calculating it
in the renderPage function. After some research (and a quick overview of the lesson
a few weeks back), I figured out that JavaScript had a built in system for times and dates.
With that, it was much easier to calculate the date based on current time/stored time.

The second problem involved something to do with the sanitization of strings. Whenever I
would try to render the comments on the page, it would come up with an error I didn't understand
at all. I couldn't even begin to think of how to fix it, and nothing came up when I looked it up
 (that I understood, at least). I'm not a person to usually use AI, but I sucked up my pride
and asked it what to do. It was a problem I still don't quite understand, to be honest... but I
know better to not be so prideful, especially if it would hold me back from completing
something for a client.

## Citations

https://www.w3schools.com (Such a big help, the site I use all the time for syntax)

https://www.geeksforgeeks.org (A site I occasionally use for syntax)

https://pugjs.org (Helped a bit to understand pug better)

https://www.datacamp.com (Helped with full stack)

https://www.gemini.com (Used for periodical fixes, namely the sanitization)

https://loremipsum.io/generator (Used for Lorem Ipsum text)