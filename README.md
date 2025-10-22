# Solar System Project

This project is a 3D representation of the solar system using Three.js. It allows users to explore the solar system, including planets and their moons, in an interactive environment.

## Project Structure

The project is organized as follows:

```
solar-system
├── src
│   ├── index.html          # Main HTML document
│   ├── main.js             # Initializes the application
│   ├── renderer.js         # WebGL renderer configuration
│   ├── scene
│   │   ├── index.js        # Scene initialization
│   │   └── solarSystem.js   # Solar system management
│   ├── objects
│   │   ├── planet.js       # Planet representation
│   │   └── moon.js         # Moon representation
│   ├── controls
│   │   └── orbitControls.js # Camera controls
│   └── styles
│       └── style.css       # CSS styles
├── package.json            # npm configuration
├── vite.config.js          # Vite configuration
├── .gitignore              # Git ignore file
└── README.md               # Project documentation
```

## Setup Instructions

1. Clone the repository to your local machine.
2. Navigate to the project directory.
3. Run `npm install` to install the necessary dependencies.
4. Use `npm run dev` to start the development server.
5. Open your browser and go to `http://localhost:3000` to view the application.

## Usage

- Use the mouse to rotate and zoom in/out of the solar system.
- Explore different planets and their moons.

## Dependencies

This project uses the following libraries:

- Three.js: A JavaScript library for creating 3D graphics in the browser.
- Vite: A build tool that provides a fast development environment.

## License

This project is licensed under the MIT License.