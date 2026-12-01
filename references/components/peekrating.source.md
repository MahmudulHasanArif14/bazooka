Help me add the <PeekRating /> component from React Bits to my project.

Variant: JS-CSS (JavaScript, plain CSS)
Docs: https://reactbits.dev/micro/peek-rating
Component source + dependencies (JSON): https://reactbits.dev/r/PeekRating-JS-CSS.json

Install it with:
npx shadcn@latest add @react-bits/PeekRating-JS-CSS

Use this configuration:
import PeekRating from './PeekRating';

<PeekRating
defaultValue={3}
count={5}
shape="star"
labels={['Poor', 'Fair', 'Good', 'Great', 'Superb']}
activeColor="#f5b400"
idleColor="#52525b"
tipColor="#27272a"
tipTextColor="#f5f5f5"
size={32}
lift={7}
magnify={1.15}
riseDuration={320}
popScale={1.3}
showTip
allowClear
onChange={value => console.log('rated', value)}
/>

Please fetch the registry JSON above for the exact source, install any listed dependencies, add the component to my project, and wire it into the right place.
If this is not the right component, the full library index is at https://reactbits.dev/llms.txt.

use this for giving rating a product secction
