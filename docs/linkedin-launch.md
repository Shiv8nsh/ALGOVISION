I built AlgoVision after spending an exam season tracing sorting passes, heap operations and tree traversals on paper. I wanted to be able to rewind one step and see exactly where my answer diverged.

The workspace shows the data, the active source line and the operation counts together. In Algorithm Arena, I can give bubble sort and insertion sort the same nearly sorted array and compare how much work each one does.

The most interesting engineering problem was making backward playback reliable. I separated the algorithms from the renderer and recorded a snapshot at each operation. That also made it possible to test the algorithms independently of the interface.

Built with React, TypeScript, Vite and SVG. If you try it, I’d love to hear which trace helped you understand a concept and which one still needs a clearer explanation.

#DataStructures #Algorithms #React #TypeScript
