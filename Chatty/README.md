# Chatty - ServiceNow Messaging App

**Chatty** is a modern, Slack-like messaging application built with React and TypeScript, designed to run seamlessly within ServiceNow. It provides a real-time chat experience with accurate online presence indicators and easy access to colleagues.

![Chatty Screenshot](./img/1.png)

## Features

### 1. Real-time Messaging
- Send and receive messages instantly.
- Messages are stored in the custom ServiceNow table `x_1122545_chatty_chatty_messages`.
- Auto-polling ensures the chat window stays up-to-date.

### 2. Smart Sidebar Navigation
The sidebar features three distinct tabs to help you find people quickly:
- **Recent:** Displays users you have recently conversed with. It checks your message history to surface relevant contacts.
- **Online:** Shows a live list of currently logged-in users. This is powered by the `sys_user_presence` table.
- **All Users:** A searchable directory of all active users in the system.

### 3. Accurate Presence Indicators
- **Green Dot:** A green online indicator ONLY appears for users who are actually logged into ServiceNow.
- **Status Text:** The chat header displays "Active now" or "Offline" based on the user's real-time status.

## Technical Stack
- **Frontend:** React 18, TypeScript, Tailwind CSS
- **Build Tool:** Vite
- **API:** Axios for communicating with ServiceNow REST APIs

## 🚀 Getting Started

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Development
Run the local development server:
```bash
npm run dev
```
*Note: Ensure your `.env` file is configured with your ServiceNow instance credentials for local development.*

### 3. Build for Production
To create the production build:
```bash
npm run build
```
This generates a single `dist/index.html` file containing the entire application, ready for deployment to ServiceNow.

## ServiceNow Configuration

### Required Tables
- **`sys_user`**: Read access (for user profiles).
- **`sys_user_presence`**: Read access (for online status).
- **`x_1122545_chatty_chatty_messages`**: Read/Write access.
    - Fields: `message` (String), `sender` (Reference to User), `recipient` (Reference to User), `sys_created_on`.

### Deployment Steps
1.  **System Property**: Create a system property (e.g., `x_chatty.ui_html`) and paste the content of `dist/index.html`.
2.  **Scripted REST API**: Create a public GET endpoint to serve this property as HTML.

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var responseBody = gs.getProperty('x_chatty.ui_html');
    response.setContentType('text/html');
    response.setStatus(200);
    response.getStreamWriter().writeString(responseBody);
})(request, response);
```

## State Management
- **`App.tsx`** handles the main state: `currentUser`, `onlineUserIds`, and the active viewing tab.
- **`api.ts`** encapsulates all ServiceNow API calls, including the logic for fetching recent conversations and deduplicating users.

---
*Built for the ServiceNow Platform*
