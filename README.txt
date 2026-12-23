VetVentures • Logo tracking prototype
Serve the contents of this folder at a stable HTTPS address. For GitHub Pages use a dedicated repository with index.html at the root and publish the root of the main branch. Keep all files together. No build required.
On a computer open the final HTTPS address, choose Print card, use 100% scale, US Letter, double sided, long edge, background graphics on and no headers. Cut the 3.5 by 2 inch rectangle. The QR code encodes that page's address. Keep it live after printing.
Scan the back, open the link, tap Start AR and allow the camera. Flip over and frame the entire front in even light. The camera is processed locally. Test one print on real phones before making copies.
The separate PDF is a proof. Its front works as a target. For a desktop webcam test run python3 -m http.server 8080 in the extracted folder and open http://localhost:8080/ on that computer. Show the front to the camera. Local HTTP prints a proof without a QR.
Includes Three.js, qrcode-generator and MindAR 1.2.5. The controller's failIfMajorPerformanceCaveat default was changed to false for software WebGL support. See included licenses.
