
import { useEffect, useState } from "react";
import "../assets/flipgame.scss"
import axios from 'axios';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
        

const Flipgame =()=>{
    const [cards, setCards]= useState([])
    const [cardPair, setCardPair] = useState(10)
    const [flip, setFlip]= useState([])
    const [visible, setVisible] = useState(false);
    const [matched, setMatched] = useState([]);

    
    const acak =()=>{
        try{

            axios.get(`https://digi-api.com/api/v1/digimon?pageSize=${cardPair}`)
            .then((res)=>{
                //simpan data dari APi ke dalam varibale data
                const data = res.data.content
                //duplikat kartu
                const gandakan = [...data, ...data]
                //acak kartu
                const shufflecard = gandakan.map((item, index)=>({
                    ...item,
                    id : index,
                    flipped: true,
                    matched : false,
                    pairId: item.id
                }))
                .sort(()=> Math.random()- 0.5)
                //kartu yang sudah di acak masukan ke dalam useState
                setCards(shufflecard)

                setTimeout(()=>{
                    setCards(prev => prev.map(card=>({
                        ...card,
                        flipped: false
                    })))
                }, 3000)


            })
        } catch(err){
            console.log(err)
        }
    }

    const handleFlip = (index) => {
        if (flip.length === 2) return;
        if (cards[index].flipped || cards[index].matched) return;

        const updatedCards = [...cards];
        updatedCards[index].flipped = true;

        const newFlip = [...flip, index];

        setCards(updatedCards);
        setFlip(newFlip);

        if (newFlip.length === 2) {
            const [first, second] = newFlip;

            if (
            updatedCards[first].pairId ===
            updatedCards[second].pairId
            ) {
                const pairId1 = updatedCards[first].pairId;
                const pairId2 = updatedCards[second].pairId;
                const matchedCards = [];
                
              const updatedMatch = cards.map((card) =>{
                    if (card.pairId === pairId1 || card.pairId === pairId2){
                        const updated = {...card, matched : true};
                        matchedCards.push(updated);
                        return updated;
                        }
                        
                        return card;
                    }    
                    );
                    setCards(updatedMatch);
                    setMatched((prev)=>[...prev, matchedCards])
                setFlip([])
            } else {
            setTimeout(() => {
                setCards((prev) =>
                prev.map((card, i) =>
                    i === first || i === second
                    ? { ...card, flipped: false }
                    : card
                )
                );

                setFlip([]);
            }, 1000);
            }
        }
    };

    useEffect(() => {
        const [first, second] = flip;
            setTimeout(() => {
            setCards(prev =>
                prev.map((card, index) =>
                index === first || index === second
                    ? { ...card, flipped: false }
                    : card
                )
            );

            setFlip([]);
            }, 3000);
        
    }, []);

    useEffect(()=>{
        acak()
    },[cardPair])

    useEffect (()=>{
        if(matched.length === cardPair){
            setVisible(true) 
        }else{

            setVisible(false)
        }

    },[matched])

    const footerContent = (
        <div>
            <Button label="Next Stage" icon="pi pi-check" onClick={() => setCardPair(cardPair+5)} autoFocus />
        </div>
    );

    return(<>
        <div className="Maincontainer">
            <span>Flip Game</span>
            <div className="inputarea">
                
              <InputNumber inputId="horizontal-buttons"  showButtons buttonLayout="horizontal" 
                    decrementButtonClassName="p-button-danger" incrementButtonClassName="p-button-success" incrementButtonIcon="pi pi-plus" decrementButtonIcon="pi pi-minus"
                     placeholder="Masukan Jumlah Kartu" value={cardPair} onValueChange={(e)=>{setCardPair(prev=>e.value); setMatched([])}} />
                <Button label="Reset" severity="warning" className="reset" onClick={()=>{acak(); setMatched([])}}/>
            </div>
            <div className="card">
                {
                    cards?.map((card,index)=>{
                        return(
                            <div className="gambar" onClick={()=>{handleFlip(index)}}> 
                                {
                                    card.flipped || card.matched ?(
                                        <img src={card.image} />
                                    ) :(
                                        <div className="back-card">
                                        ?
                                        </div>
                                    )
                                }
                            </div>
                        )
                    })
                }
            </div>

        </div>
    <Dialog header="Complete" footer={footerContent} visible={visible} style={{ width: '50vw' }} onHide={() => {if (!visible) return; setVisible(false); }}>
    <p className="m-0">
        CONGRATULATION !!!! ON COMPLETING THIS STAGE, KEEP AN EYE ON THE NEXT GAME!!!
    </p>
    
</Dialog>
    </>
    )
}
export default Flipgame;