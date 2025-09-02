# AI Quiz API Documentation

## Overview

The AI Quiz API is designed to generate multiple choice questions from PDF documents and PowerPoint presentations using AI. The API accepts PDF, PPT, or PPTX files and configuration settings, then returns structured question data that can be directly imported into the question bank system. PowerPoint files are automatically converted to PDF format before processing to ensure optimal compatibility with the AI model.

## API Endpoint

```
POST /api/generate-quiz
```

## Request Format

### Content-Type
```
multipart/form-data
```

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | File | Yes | PDF, PPT, or PPTX file to process (max size: 10MB) |
| `settings` | JSON String | Yes | Configuration settings for question generation |

### Settings Object Structure

```json
{
  "numQuestions": 10,
  "difficulty": "medium",
  "language": "en"
}
```

#### Settings Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `numQuestions` | Integer | Yes | - | Number of questions to generate (1-100) |
| `questionType` | String | No | "multichoice" | Type of questions to generate |
| `difficulty` | String | No | "medium" | Difficulty level of questions |
| `language` | String | No | "en" | Language for question generation |

#### Supported Question Types

- `singlechoice` - Single choice questions (one correct answer)
- `multichoice` - Multiple choice questions (multiple correct answers)

#### Supported Difficulty Levels

- `low` - Easy questions
- `medium` - Medium difficulty questions
- `high` - Hard questions

## Response Format

### Success Response

```json
{
  "status": 1,
  "items": [
    {
      "type": "multichoice",
      "question": "What are the main components of a computer system?",
      "options": [
        "CPU and RAM only",
        "CPU, RAM, and Storage",
        "Monitor and Keyboard",
        "Software applications"
      ],
      "correctIndices": [1],
      "level": "medium"
    }
  ],
  "meta": {
    "totalQuestions": 10,
    "processingTime": "2.5s",
    "sourceDocument": "document.pdf"
  }
}
```

### Error Response

```json
{
  "status": 0,
  "error": {
    "message": "Invalid PDF format",
    "code": "INVALID_FILE"
  }
}
```

## Question Object Structure

### Single Choice Questions

```json
{
  "type": "singlechoice",
  "question": "What is the capital of France?",
  "options": ["London", "Paris", "Berlin", "Madrid", "Rome"],
  "correctIndex": 1,
  "level": "medium"
}
```

### Multiple Choice Questions

```json
{
  "type": "multichoice",
  "question": "Which of the following are programming languages?",
  "options": ["Python", "Java", "HTML", "CSS", "SQL"],
  "correctIndices": [0, 1],
  "level": "medium"
}
```

## Field Descriptions

### Question Object Fields

| Field | Type | Description |
|-------|------|-------------|
| `type` | String | Question type (singlechoice, multichoice) |
| `question` | String | The question text |
| `options` | Array | Array of exactly 5 answer options |
| `correctIndex` | Integer | Index of correct answer for single choice (0-4) |
| `correctIndices` | Array | Array of correct answer indices for multichoice (0-4) |
| `level` | String | Difficulty level (low, medium, high) |

### Index Mapping

For multiple choice questions, the index mapping is:
- 0 = Option A (first option)
- 1 = Option B (second option)
- 2 = Option C (third option)
- 3 = Option D (fourth option)
- 4 = Option E (fifth option)

## Example Usage

### cURL Example

```bash
curl -X POST \
  -F "file=@document.pdf" \
  -F 'settings={"numQuestions": 5, "difficulty": "medium", "language": "en"}' \
  http://localhost:3000/api/generate-quiz
```

### JavaScript Example

```javascript
const formData = new FormData();
formData.append('file', pdfFile);
formData.append('settings', JSON.stringify({
  numQuestions: 10,
  difficulty: 'medium',
  language: 'en'
}));

fetch('/api/generate-quiz', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => {
  if (data.status === 1) {
    console.log('Generated questions:', data.items);
  } else {
    console.error('Error:', data.error);
  }
});
```

### PHP Example

```php
$settings = [
    'numQuestions' => 10,
    'difficulty' => 'medium',
    'language' => 'en'
];

$postData = [
    'file' => new CURLFile('document.pdf', 'application/pdf', 'document.pdf'),
    'settings' => json_encode($settings)
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'http://localhost:3000/api/generate-quiz');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$data = json_decode($response, true);
```

## Error Codes

| Code | Description |
|------|-------------|
| `INVALID_FILE` | Invalid or corrupted file |
| `INVALID_FILE_TYPE` | Unsupported file type (only PDF, PPT, PPTX allowed) |
| `FILE_TOO_LARGE` | File exceeds size limit |
| `INVALID_SETTINGS` | Invalid settings configuration |
| `PPT_CONVERSION_ERROR` | Error converting PowerPoint file to PDF |
| `PROCESSING_ERROR` | Error during question generation |
| `AI_SERVICE_ERROR` | Error in AI service |

## Rate Limiting

- Maximum 10 requests per minute per IP
- Maximum file size: 10MB
- Maximum questions per request: 100

## Security

- API requires authentication via `X-AIQUIZ-SECRET` header
- Only PDF files are accepted
- File content is validated before processing

## Integration with Question Bank

The generated questions can be directly imported into the question bank system using the following mapping:

| AI API Field | Question Bank Field |
|--------------|-------------------|
| `type` | `question_type` |
| `question` | `question` |
| `options[0]` | `opt_a` |
| `options[1]` | `opt_b` |
| `options[2]` | `opt_c` |
| `options[3]` | `opt_d` |
| `options[4]` | `opt_e` |
| `correctIndex` | `correct` (single option field name for single choice, e.g., "opt_a") |
| `correctIndices` | `correct` (JSON array of option field names for multichoice, e.g., ["opt_b","opt_c"]) |
| `level` | `level` |

## Best Practices

1. **File Quality**: Use high-quality, text-based PDFs or well-structured PowerPoint presentations for best results
2. **Question Count**: Start with 5-10 questions and adjust based on content length
3. **Difficulty Levels**: Use appropriate difficulty levels for target audience
4. **Language**: Ensure document language matches the language setting
5. **Content Review**: Always review generated questions before using them in assessments
6. **PowerPoint Tips**: For PPT/PPTX files, ensure slides contain sufficient text content. Files are automatically converted to PDF for optimal processing.

## Troubleshooting

### Common Issues

1. **Empty Questions**: Check if document contains extractable text
2. **Poor Quality Questions**: Try different difficulty levels
3. **Timeout Errors**: Reduce number of questions or use smaller files
4. **Authentication Errors**: Verify API secret is correctly configured
5. **PowerPoint Issues**: Ensure PPT/PPTX files have readable text content (not just images)
6. **Conversion Errors**: PowerPoint files are automatically converted to PDF. Ensure files are not corrupted.

### Support

For technical support or questions about the API, please contact the development team.
