import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {YourFeedIntro} from './YourFeedIntro';
import {ConfigGuide} from './ConfigGuide';
import timing from './timing.json';
import guide from './guide-timeline.json';
const Root: React.FC = () => <>
  <Composition id="YourFeedIntroZh" component={YourFeedIntro} durationInFrames={timing.duration * 30} fps={30} width={1920} height={1080}/>
  <Composition id="YourFeedConfigGuideZh" component={ConfigGuide} durationInFrames={Math.round(guide.duration * 30)} fps={30} width={1920} height={1080}/>
</>;
registerRoot(Root);
