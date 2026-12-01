Help me add the <SlideCommit /> component from React Bits to my project.

Variant: JS-CSS (JavaScript, plain CSS)
Docs: https://reactbits.dev/micro/slide-commit
Component source + dependencies (JSON): https://reactbits.dev/r/SlideCommit-JS-CSS.json

Install it with:
npx shadcn@latest add @react-bits/SlideCommit-JS-CSS

Use this configuration:
import SlideCommit from './SlideCommit';

<SlideCommit
label="Slide to pay"
doneLabel="Paid"
errorLabel="Payment failed"
onConfirm={() => api.pay(order)}
onDone={() => console.log('paid')}
onError={reason => console.log(reason)}
trackColor="#262626"
handleColor="#f5f5f5"
successColor="#22c55e"
dangerColor="#e5484d"
width={280}
height={56}
radius={28}
speed={50}
returnBounce={0.38}
landingDip={0.026}
holdMs={1500}
/>

Please fetch the registry JSON above for the exact source, install any listed dependencies, add the component to my project, and wire it into the right place.
If this is not the right component, the full library index is at https://reactbits.dev/llms.txt.

for button add this confirm button
