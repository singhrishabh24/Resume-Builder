# Resume-Builder
A web-based resume builder with live preview and PDF export.
# 📄 Resume Builder

A modern, web-based resume builder that allows users to create, preview, and export professional resumes in minutes. This tool features a live-updating preview, multiple professional templates, and a clean, user-friendly interface.

![Resume Builder Screenshot](https://user-gen-media-assets.s3.amazonaws.com/gpt4o_images/65da98ba-321a-447d-b527-4001897c93a2.png)

## ✨ Features

This project is built with vanilla HTML, CSS, and JavaScript, focusing on a fast, lightweight, and dependency-free user experience.

*   **Live Preview**: See your changes instantly as you type. What you see is what you get.
*   **Multiple Templates**: Choose from 16 professional templates across four distinct categories:
    *   **Modern**: Polished layouts with clear, modern typography.
    *   **Minimal**: Simple, airy designs focused on scannability.
    *   **Classic**: Traditional, serif-based formats for a timeless look.
    *   **Creative**: Expressive styles for visual and portfolio-based roles.
*   **Dynamic Content**: Easily add, edit, and remove sections for work experience, education, skills, and projects.
*   **PDF Export**: Download a clean, print-ready PDF of your final resume, optimized for A4 size.
*   **Local Storage**: Your data is automatically saved in your browser's local storage, so you can pick up where you left off.
*   **Responsive Design**: Fully functional on desktop, tablet, and mobile devices.
*   **Interactive UI**: Includes interactive modals for template previews and a contact form.

## 🚀 Getting Started

To run this project locally, simply follow these steps:

1.  **Clone the repository**:
    ```
    git clone https://github.com/your-username/resume-builder.git
    ```
2.  **Navigate to the project directory**:
    ```
    cd resume-builder
    ```
3.  **Open `home.html` in your browser**:
    No server or build step is required. Just open the `home.html` file directly in a modern web browser like Chrome, Firefox, or Edge.

## 🛠️ Technologies Used

This project was built from the ground up using core web technologies, demonstrating proficiency in front-end fundamentals.

*   **HTML5**: For the structure and content of the application.
*   **CSS3**: For all styling, including layouts, template designs, and responsive behavior.
    *   **CSS Variables**: For easy theme management and template switching.
    *   **Flexbox & Grid**: For modern, responsive layouts.
*   **JavaScript (ES6+)**: For all application logic, including:
    *   Live data binding between the form and the preview.
    *   Dynamic creation of form elements for repeatable sections.
    *   Local storage management to persist user data.
    *   Client-side PDF generation via the browser's print functionality.
    *   Interactive modals for template previews and contact form.

## 📁 File Structure

The project is organized into three main files:

*   `home.html`: The main HTML file containing the entire page structure, including the builder form and preview pane.
*   `home.css`: The stylesheet containing all the visual rules for the application, including the base layout and all 16 template-specific styles.
*   `home.js`: The JavaScript file that powers all the interactivity, data handling, and live preview updates.

## 💡 How It Works

The application operates entirely on the client side. Here’s a brief overview of the logic:

1.  **Data Model**: A JavaScript object holds all the resume data.
2.  **Form Binding**: Event listeners on the form inputs update the data object in real-time.
3.  **Live Rendering**: Whenever the data object changes, a `renderPreview()` function is called. This function updates the HTML content of the live preview pane to reflect the new data.
4.  **Template Switching**: The user can select a template, which applies a corresponding CSS class to the preview container. This class activates a new set of CSS rules, changing the appearance of the resume without altering the HTML structure.
5.  **PDF Export**: The "Download PDF" button triggers the browser's `window.print()` function. Custom print-only CSS ensures that only the resume preview is printed, formatted cleanly for a standard A4 page.

## 📞 Contact

If you have any questions, feedback, or would like to get in touch, please use the **Contact** link in the site's footer.

---
