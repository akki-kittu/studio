# **App Name**: SmartRoute Hospital Navigator

## Core Features:

- Patient Condition Input: Dropdown to select patient condition (mild, moderate, critical).
- Location Detection: Auto-detect GPS location or manual input using a search box; suggest locations from Google Maps.
- Hospital Ranking Algorithm: Rank hospitals based on equipment, doctor availability, and distance; determine weights for each parameter, adjustable via an admin console. Consider allowing users to manually flag hospital situations as tool to bias selection in real time
- Distance Calculation: Utilize the Haversine formula to calculate distances between ambulance and hospitals.
- Hospital Display: Show top 3 hospitals with name, distance in km, availability indicators (equipment/doctors), and 'Navigate' link to Google Maps.
- Hospital Data Management: Manage a sample JSON dataset of hospitals, including equipment, doctor availability, and GPS coordinates, and load/refresh it via UI button.

## Style Guidelines:

- Primary color: Deep sky blue (#42A5F5) to inspire confidence.
- Background color: Light blue (#E1F5FE), same hue as the primary color but heavily desaturated, creating a calm and professional atmosphere.
- Accent color: Sky blue (#81D4FA), slightly to the left of the primary on the color wheel, to create highlights that subtly contrast.
- Body and headline font: 'Inter' for a modern, neutral, and readable experience.
- Use clear and recognizable icons for hospital indicators, conditions, and navigation prompts, ensuring accessibility.
- Maintain a clean, responsive layout optimized for mobile, ensuring readability and easy tap targets, particularly on maps and lists.
- Subtle transitions and animations to guide the user, such as map zooming, list updates, and indicator changes.