# 🤖 Apify Actor Manager

A modern web application for executing Apify actors with ease. This application provides a user-friendly interface to authenticate with Apify, select actors, configure their parameters, and execute them to get results.

## 📋 Table of Contents

- [Installation](#installation)
- [Demo API Key](#demo-api-key)
- [Actors Available](#actors-available)
- [Input Schema Structure](#input-schema-structure)
- [Workflow](#workflow)
- [Features](#features)
- [Technologies Used](#technologies-used)

## 🚀 Installation

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn package manager

### Steps

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd Internshala_GrowthLab
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Run the development server**

   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000) to view the application.

## 🔑 Demo API Key

For demonstration purposes, you can use this API key:

```
apify_api_secret_key
```

**Note:** This is a demo API key provided for testing the application. For production use, please use your own Apify API key from the [Apify Console](https://console.apify.com/account/integrations).

## 🎭 Actors Available

The demo API key has access to two actors:

### 1. my-actor

- **Has input schema defined**
- Will show a structured form based on the schema
- Parameters are automatically validated

### 2. insta-scrapper

- **No input schema defined**
- Will show manual JSON input option
- Use the following test input:

```json
{
  "addParentData": false,
  "directUrls": ["https://www.instagram.com/humansofny/"],
  "enhanceUserSearchWithFacebookPage": false,
  "isUserReelFeedURL": false,
  "isUserTaggedFeedURL": false,
  "resultsLimit": 10,
  "resultsType": "posts",
  "searchLimit": 1,
  "searchType": "hashtag"
}
```

**Important:** The `resultsLimit` parameter must be 10 or less to avoid execution errors.

## 📝 Input Schema Structure

The application assumes that actor input schemas are defined in the file structure `.actor/input_schema.json` with the following structure:

```json
{
  "title": "Scrape data from a web page",
  "type": "object",
  "schemaVersion": 1,
  "properties": {
    "url": {
      "title": "URL of the page",
      "type": "string",
      "description": "The URL of website you want to get the data from.",
      "editor": "textfield",
      "prefill": "https://internshala.com/"
    }
  },
  "required": ["url"]
}
```

### Schema Behavior

- **If schema is defined**: The application will show a structured form with proper validation
- **If schema is not defined**: The application will show a manual JSON input section where you can provide custom parameters
- **Additional JSON input**: Available for both cases to provide extra parameters not defined in the schema

## 🔄 Workflow

### Step 1: Authentication

1. Enter your Apify API key in the authentication section
2. Click "Connect" to validate the API key
3. The application will fetch and display your available actors

![Authentication Step](./public/1.png)

### Step 2: Actor Selection

1. Browse through the list of available actors
2. Click on an actor to select it for configuration
3. You'll be redirected to the configuration page

![Actor Selection Step](./public/2.png)

### Step 3: Configuration

1. **If the actor has a schema**: Fill out the structured form with the required parameters
2. **If the actor has no schema**: Use the manual JSON input section to provide parameters
3. Optionally add additional JSON parameters in the "Additional JSON Parameters" section
4. Click "Execute Actor" to start the execution

![Configuration Step](./public/3.png)

### Step 4: Execution & Results

1. The actor will be executed with your provided parameters
2. Wait for the execution to complete (may take a few minutes)
3. View the results in a formatted JSON display
4. Option to execute another actor or start over

![Execution Step](./public/4.png)
![Results Step](./public/5.png)

## 🛠️ Technologies Used

- **Frontend**: Next.js 14 with React
- **Styling**: CSS3 with modern gradients and animations
- **API Integration**: Axios for HTTP requests
- **State Management**: React hooks (useState, useEffect)
- **Routing**: Next.js App Router
- **Deployment**: Ready for Vercel deployment

## 🚨 Important Notes

- **Results Limit**: The `resultsLimit` parameter must be 10 or less to avoid execution errors
- **API Key Security**: Never expose your API key in client-side code for production use
- **Execution Time**: Some actors may take several minutes to complete execution
- **Rate Limits**: Be aware of Apify's rate limits for API calls
